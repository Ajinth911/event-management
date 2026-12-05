/**
 * Server-side authoritative pricing calculation.
 * Never trusts client-computed prices, taxes, or discounts.
 */
const calculateOrderPricing = ({ ticket, quantity, coupon = null }) => {
  const unitPrice = Number(ticket.effectivePrice ?? ticket.price);
  const subtotal = Number((unitPrice * quantity).toFixed(2));
  const gstPercent = Number(ticket.gstPercent ?? 18);
  const gstAmount = Number(((subtotal * gstPercent) / 100).toFixed(2));

  let discountAmount = 0;
  let appliedCouponCode = '';

  if (coupon) {
    appliedCouponCode = coupon.code;
    if (coupon.discountType === 'percent') {
      discountAmount = Number(((subtotal * coupon.discountValue) / 100).toFixed(2));
      if (coupon.maxDiscountAmount && discountAmount > coupon.maxDiscountAmount) {
        discountAmount = Number(coupon.maxDiscountAmount);
      }
    } else {
      discountAmount = Number(coupon.discountValue);
    }
    // Never let discount exceed subtotal + gst
    if (discountAmount > subtotal + gstAmount) {
      discountAmount = Number((subtotal + gstAmount).toFixed(2));
    }
  }

  const totalAmount = Math.max(0, Number((subtotal + gstAmount - discountAmount).toFixed(2)));

  return {
    unitPrice,
    subtotal,
    gstPercent,
    gstAmount,
    couponCode: appliedCouponCode,
    discountAmount,
    totalAmount,
    currency: 'INR',
  };
};

/**
 * Validate a coupon document against event, ticket, quantity, and subtotal.
 */
const validateCouponEligibility = ({ coupon, ticket, subtotal }) => {
  if (!coupon || !coupon.isActive) {
    return { valid: false, message: 'Invalid or inactive coupon code.' };
  }
  if (new Date(coupon.expiryDate) < new Date()) {
    return { valid: false, message: 'This coupon has expired.' };
  }
  if (coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, message: 'This coupon has reached its usage limit.' };
  }
  if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) {
    return {
      valid: false,
      message: `Minimum order amount of ₹${coupon.minOrderAmount.toLocaleString('en-IN')} required for this coupon.`,
    };
  }
  if (
    Array.isArray(coupon.applicableTicketIds) &&
    coupon.applicableTicketIds.length > 0 &&
    !coupon.applicableTicketIds.some((id) => String(id) === String(ticket._id))
  ) {
    return { valid: false, message: 'This coupon does not apply to the selected ticket tier.' };
  }

  return { valid: true };
};

module.exports = { calculateOrderPricing, validateCouponEligibility };

