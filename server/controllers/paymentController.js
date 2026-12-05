const Event = require('../models/Event');
const TicketType = require('../models/TicketType');
const Coupon = require('../models/Coupon');
const Registration = require('../models/Registration');
const Payment = require('../models/Payment');
const {
  createRazorpayOrder,
  verifyCheckoutSignature,
  verifyWebhookSignature,
  initiateRazorpayRefund,
} = require('../utils/razorpay');
const { calculateOrderPricing, validateCouponEligibility } = require('../utils/pricing');
const { generateTicketCode, generateTicketQR } = require('../utils/qr');
const { sendTicketConfirmationEmail } = require('../utils/email');

/**
 * Finalize a paid registration idempotently (used by both /verify and /webhook).
 * Atomically increments ticket soldCount and coupon usedCount only once.
 */
const finalizePaidRegistration = async ({ registration, payment, paymentId, signature, method }) => {
  // Atomically transition from pending/failed -> paid to guarantee idempotency
  const updatedReg = await Registration.findOneAndUpdate(
    { _id: registration._id, status: { $ne: 'paid' } },
    {
      $set: {
        status: 'paid',
        razorpayPaymentId: paymentId,
      },
    },
    { new: true }
  );

  // Already finalized by another callback (e.g. webhook raced with client verify)
  if (!updatedReg) {
    return Registration.findById(registration._id).populate('eventId');
  }

  // Atomically reserve seats with an overbooking guard
  const ticketUpdated = await TicketType.findOneAndUpdate(
    {
      _id: updatedReg.ticketTypeId,
      $expr: { $lte: [{ $add: ['$soldCount', updatedReg.quantity] }, '$seatLimit'] },
    },
    { $inc: { soldCount: updatedReg.quantity } },
    { new: true }
  );

  if (!ticketUpdated) {
    // Still increment so inventory remains accurate and flag in notes for admin review
    await TicketType.findByIdAndUpdate(updatedReg.ticketTypeId, {
      $inc: { soldCount: updatedReg.quantity },
    });
    updatedReg.notes = 'Flagged: completed while last seats were concurrently booked.';
  }

  // Increment coupon usage if one was applied
  if (updatedReg.pricing?.couponCode) {
    await Coupon.findOneAndUpdate(
      { eventId: updatedReg.eventId, code: updatedReg.pricing.couponCode },
      { $inc: { usedCount: 1 } }
    );
  }

  // Generate QR code for venue check-in
  const qrDataUrl = await generateTicketQR({
    ticketCode: updatedReg.ticketCode,
    registrationId: updatedReg._id,
    eventId: updatedReg.eventId,
    attendeeName: updatedReg.attendee.fullName,
  });

  updatedReg.qrDataUrl = qrDataUrl;
  await updatedReg.save();

  if (payment) {
    payment.razorpayPaymentId = paymentId;
    if (signature) payment.razorpaySignature = signature;
    if (method) payment.method = method;
    payment.status = 'captured';
    await payment.save();
  }

  // Send confirmation email asynchronously
  const event = await Event.findById(updatedReg.eventId).lean();
  if (event) {
    const emailRes = await sendTicketConfirmationEmail({ registration: updatedReg, event });
    if (emailRes.sent) {
      updatedReg.emailSent = true;
      await updatedReg.save();
    }
  }

  return Registration.findById(updatedReg._id).populate('eventId');
};

/**
 * POST /api/payment/create-order
 * Calculates price exclusively on the SERVER from MongoDB, verifies seat availability,
 * creates a Razorpay Order (or completes immediately if totalAmount === 0), and returns order_id.
 */
exports.createOrder = async (req, res, next) => {
  try {
    const { eventId, ticketTypeId, quantity, attendee, additionalAttendees = [], couponCode } =
      req.body;

    const event = await Event.findOne({ _id: eventId, status: 'published' });
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found or not published.' });
    }

    const ticket = await TicketType.findOne({ _id: ticketTypeId, eventId, isActive: true });
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Selected ticket tier is unavailable.' });
    }

    // Check ticket sale window
    const now = new Date();
    if (ticket.saleStartDate && now < new Date(ticket.saleStartDate)) {
      return res.status(400).json({ success: false, message: 'Ticket sales have not started yet.' });
    }
    if (ticket.saleEndDate && now > new Date(ticket.saleEndDate)) {
      return res.status(400).json({ success: false, message: 'Ticket sales have ended.' });
    }

    // Server-side seat availability check to prevent overbooking
    const seatsLeft = Math.max(0, ticket.seatLimit - ticket.soldCount);
    if (seatsLeft < quantity) {
      return res.status(409).json({
        success: false,
        message:
          seatsLeft === 0
            ? 'Sorry, this ticket tier is sold out.'
            : `Only ${seatsLeft} seat(s) left for ${ticket.name}.`,
      });
    }

    if (quantity > ticket.maxPerOrder) {
      return res.status(400).json({
        success: false,
        message: `You can purchase at most ${ticket.maxPerOrder} tickets per order.`,
      });
    }

    // Validate optional coupon on the server
    let coupon = null;
    if (couponCode && String(couponCode).trim()) {
      coupon = await Coupon.findOne({
        eventId,
        code: String(couponCode).trim().toUpperCase(),
      });
      const basePricing = calculateOrderPricing({ ticket, quantity });
      const check = validateCouponEligibility({
        coupon,
        ticket,
        subtotal: basePricing.subtotal,
      });
      if (!check.valid) {
        return res.status(400).json({ success: false, message: check.message });
      }
    }

    // Authoritative server-side pricing
    const pricing = calculateOrderPricing({ ticket, quantity, coupon });
    const ticketCode = generateTicketCode('VIBE');

    // Create pending Registration record
    const registration = await Registration.create({
      ticketCode,
      eventId,
      ticketTypeId,
      ticketName: ticket.name,
      quantity,
      attendee: {
        fullName: attendee.fullName,
        email: attendee.email,
        phone: attendee.phone,
        customFields: attendee.customFields || {},
      },
      additionalAttendees,
      pricing,
      status: 'pending',
    });

    // Handle 100%-discounted / free ticket without hitting Razorpay
    if (pricing.totalAmount <= 0) {
      const finalized = await finalizePaidRegistration({
        registration,
        payment: null,
        paymentId: `FREE_${ticketCode}`,
        signature: 'FREE_ORDER',
        method: 'free',
      });

      return res.status(201).json({
        success: true,
        freeOrder: true,
        registration: finalized,
      });
    }

    // Create Razorpay order on the server
    const { order, amountPaise } = await createRazorpayOrder({
      amountInr: pricing.totalAmount,
      receipt: ticketCode,
      notes: {
        registrationId: String(registration._id),
        eventId: String(event._id),
        ticketName: ticket.name,
        attendeeEmail: attendee.email,
      },
    });

    registration.razorpayOrderId = order.id;
    await registration.save();

    await Payment.create({
      registrationId: registration._id,
      eventId: event._id,
      razorpayOrderId: order.id,
      amount: pricing.totalAmount,
      amountPaise,
      currency: 'INR',
      status: 'created',
    });

    res.status(201).json({
      success: true,
      freeOrder: false,
      keyId: process.env.RAZORPAY_KEY_ID,
      orderId: order.id,
      amount: amountPaise,
      currency: 'INR',
      registrationId: registration._id,
      ticketCode: registration.ticketCode,
      pricing,
      prefill: {
        name: attendee.fullName,
        email: attendee.email,
        contact: attendee.phone,
      },
      eventTitle: event.title,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/payment/verify
 * Verifies Razorpay Checkout HMAC-SHA256 signature and confirms ticket.
 */
exports.verifyPayment = async (req, res, next) => {
  try {
    const { registrationId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const registration = await Registration.findById(registrationId);
    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration record not found.' });
    }

    if (registration.razorpayOrderId !== razorpay_order_id) {
      return res.status(400).json({ success: false, message: 'Order ID mismatch.' });
    }

    const isValid = verifyCheckoutSignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    if (!isValid) {
      registration.status = 'failed';
      await registration.save();
      await Payment.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id },
        { status: 'failed', failureReason: 'Invalid HMAC signature' }
      );
      return res.status(400).json({
        success: false,
        message: 'Payment signature verification failed. Please contact support.',
      });
    }

    const payment = await Payment.findOne({ razorpayOrderId: razorpay_order_id });
    const finalized = await finalizePaidRegistration({
      registration,
      payment,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    res.json({
      success: true,
      message: 'Payment verified and ticket confirmed!',
      registration: finalized,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/payment/mark-failed
 * Marks an aborted or failed Razorpay checkout attempt cleanly so the attendee can retry.
 */
exports.markPaymentFailed = async (req, res, next) => {
  try {
    const { registrationId, reason } = req.body;
    const registration = await Registration.findById(registrationId);
    if (!registration || registration.status === 'paid') {
      return res.json({ success: true });
    }

    registration.status = 'failed';
    await registration.save();

    if (registration.razorpayOrderId) {
      await Payment.findOneAndUpdate(
        { razorpayOrderId: registration.razorpayOrderId },
        { status: 'failed', failureReason: reason || 'Payment cancelled or failed by user' }
      );
    }

    res.json({ success: true, message: 'Payment failure recorded.' });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/payment/webhook
 * Asynchronous Razorpay Webhook handler using raw request body for signature validation.
 * Handles `payment.captured` and `payment.failed`.
 */
exports.handleWebhook = async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const rawBody = req.rawBody;

    if (!verifyWebhookSignature(rawBody, signature)) {
      return res.status(400).json({ success: false, message: 'Invalid webhook signature' });
    }

    const payload = req.body;
    const eventName = payload.event;
    const paymentEntity = payload?.payload?.payment?.entity;

    if (!paymentEntity?.order_id) {
      return res.json({ received: true });
    }

    const orderId = paymentEntity.order_id;
    const payment = await Payment.findOne({ razorpayOrderId: orderId });
    const registration = await Registration.findOne({ razorpayOrderId: orderId });

    if (payment) {
      payment.webhookPayload = payload;
    }

    if (eventName === 'payment.captured' && registration) {
      await finalizePaidRegistration({
        registration,
        payment,
        paymentId: paymentEntity.id,
        method: paymentEntity.method || '',
      });
    } else if (eventName === 'payment.failed' && registration && registration.status !== 'paid') {
      registration.status = 'failed';
      await registration.save();
      if (payment) {
        payment.status = 'failed';
        payment.failureReason =
          paymentEntity.error_description || paymentEntity.error_reason || 'Payment failed';
        await payment.save();
      }
    }

    res.json({ received: true });
  } catch (error) {
    console.error('[Razorpay Webhook Error]', error.message);
    res.status(500).json({ success: false, message: 'Webhook processing error' });
  }
};

/**
 * POST /api/payment/refund/:registrationId (Admin Protected)
 * Triggers a Razorpay refund (if paid via Razorpay) and marks registration as refunded,
 * releasing the booked seats back into ticket inventory.
 */
exports.refundRegistration = async (req, res, next) => {
  try {
    const { registrationId } = req.params;
    const { reason = 'Admin initiated refund' } = req.body || {};

    const registration = await Registration.findById(registrationId);
    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found.' });
    }

    if (registration.status !== 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Only paid registrations can be refunded.',
      });
    }

    let refundId = `MANUAL_REFUND_${Date.now()}`;
    if (
      registration.razorpayPaymentId &&
      !registration.razorpayPaymentId.startsWith('FREE_') &&
      process.env.RAZORPAY_KEY_ID &&
      !process.env.RAZORPAY_KEY_ID.includes('xxxx')
    ) {
      const rzpRefund = await initiateRazorpayRefund({
        paymentId: registration.razorpayPaymentId,
        amountInr: registration.pricing.totalAmount,
        notes: { reason, ticketCode: registration.ticketCode },
      });
      refundId = rzpRefund.id;
    }

    registration.status = 'refunded';
    registration.refundId = refundId;
    registration.refundedAt = new Date();
    registration.notes = reason;
    await registration.save();

    // Release seats back to TicketType inventory
    await TicketType.findByIdAndUpdate(registration.ticketTypeId, {
      $inc: { soldCount: -registration.quantity },
    });

    await Payment.findOneAndUpdate(
      { registrationId: registration._id },
      {
        status: 'refunded',
        refundId,
        refundAmount: registration.pricing.totalAmount,
      }
    );

    res.json({
      success: true,
      message: 'Registration refunded successfully.',
      registration,
    });
  } catch (error) {
    next(error);
  }
};

