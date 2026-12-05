const Razorpay = require('razorpay');
const crypto = require('crypto');

/**
 * ============================================================================
 * RAZORPAY PAYMENT SECURITY UTILITY
 * ============================================================================
 * End-to-End Secure Flow:
 * 1. Client selects ticket + quantity + optional coupon and submits attendee details.
 * 2. POST /api/payment/create-order recalculates the EXACT amount on the SERVER
 *    from MongoDB (TicketType.effectivePrice, GST %, valid Coupon) — never trusting
 *    any total sent by the browser.
 * 3. Server calls Razorpay Orders API (`amount` in paise = INR * 100) and stores a
 *    `pending` Registration + `created` Payment record linked to `razorpayOrderId`.
 * 4. Frontend opens Razorpay Checkout modal using `order_id` and public `RAZORPAY_KEY_ID`.
 * 5. After checkout succeeds, Razorpay returns `razorpay_order_id`, `razorpay_payment_id`,
 *    and `razorpay_signature`. Frontend posts them to POST /api/payment/verify.
 * 6. Server verifies HMAC-SHA256(razorpay_order_id + "|" + razorpay_payment_id, KEY_SECRET)
 *    using timingSafeEqual. Only after cryptographic proof does the server mark the
 *    registration as `paid`, increment `soldCount` atomically, generate the QR ticket,
 *    and send the confirmation email.
 * 7. POST /api/payment/webhook independently handles asynchronous Razorpay events
 *    (`payment.captured`, `payment.failed`) verified against `RAZORPAY_WEBHOOK_SECRET`,
 *    guaranteeing consistency even if the user closes the browser mid-checkout.
 * ============================================================================
 */

let razorpayInstance = null;

const getRazorpayClient = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret || keyId.includes('xxxx')) {
    return null;
  }

  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  }

  return razorpayInstance;
};

/**
 * Create an order on Razorpay (amount in INR, converted to integer paise).
 */
const createRazorpayOrder = async ({ amountInr, receipt, notes = {} }) => {
  const client = getRazorpayClient();
  const amountPaise = Math.round(Number(amountInr) * 100);

  if (!client) {
    throw new Error(
      'Razorpay keys are not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env.'
    );
  }

  const order = await client.orders.create({
    amount: amountPaise,
    currency: 'INR',
    receipt,
    notes,
  });

  return { order, amountPaise };
};

/**
 * Verify Checkout HMAC-SHA256 signature returned to the client handler.
 * Formula: HMAC_SHA256(razorpay_order_id + "|" + razorpay_payment_id, RAZORPAY_KEY_SECRET)
 */
const verifyCheckoutSignature = ({ orderId, paymentId, signature }) => {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret || !orderId || !paymentId || !signature) return false;

  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const receivedBuf = Buffer.from(signature, 'utf8');

  if (expectedBuf.length !== receivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
};

/**
 * Verify Razorpay Webhook X-Razorpay-Signature against raw request body.
 */
const verifyWebhookSignature = (rawBody, signature) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret || !signature || !rawBody) return false;

  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const receivedBuf = Buffer.from(signature, 'utf8');

  if (expectedBuf.length !== receivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
};

/**
 * Trigger a full or partial refund via Razorpay Refunds API.
 */
const initiateRazorpayRefund = async ({ paymentId, amountInr, notes = {} }) => {
  const client = getRazorpayClient();
  if (!client) {
    throw new Error('Razorpay keys are not configured for refunds.');
  }

  const payload = { notes };
  if (amountInr) {
    payload.amount = Math.round(Number(amountInr) * 100);
  }

  return client.payments.refund(paymentId, payload);
};

module.exports = {
  getRazorpayClient,
  createRazorpayOrder,
  verifyCheckoutSignature,
  verifyWebhookSignature,
  initiateRazorpayRefund,
};

