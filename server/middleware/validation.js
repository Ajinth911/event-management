const { body, validationResult } = require('express-validator');

/**
 * Shared validation error handler.
 * Returns HTTP 422 with structured field errors if validation fails.
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed. Please check your input.',
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

const loginValidation = [
  body('email').trim().isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password is required'),
  handleValidationErrors,
];

const createOrderValidation = [
  body('eventId').isMongoId().withMessage('Valid eventId is required'),
  body('ticketTypeId').isMongoId().withMessage('Valid ticketTypeId is required'),
  body('quantity')
    .isInt({ min: 1, max: 50 })
    .withMessage('Quantity must be an integer between 1 and 50'),
  body('attendee.fullName')
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Full name must be at least 2 characters'),
  body('attendee.email').trim().isEmail().withMessage('Valid email address is required'),
  body('attendee.phone')
    .trim()
    .matches(/^[+]?[0-9\s-]{8,16}$/)
    .withMessage('Valid phone number is required'),
  body('couponCode').optional({ values: 'falsy' }).trim().isLength({ max: 40 }),
  handleValidationErrors,
];

const verifyPaymentValidation = [
  body('registrationId').isMongoId().withMessage('Valid registrationId is required'),
  body('razorpay_order_id').trim().notEmpty().withMessage('razorpay_order_id is required'),
  body('razorpay_payment_id').trim().notEmpty().withMessage('razorpay_payment_id is required'),
  body('razorpay_signature').trim().notEmpty().withMessage('razorpay_signature is required'),
  handleValidationErrors,
];

const applyCouponValidation = [
  body('eventId').isMongoId().withMessage('Valid eventId is required'),
  body('ticketTypeId').isMongoId().withMessage('Valid ticketTypeId is required'),
  body('quantity').isInt({ min: 1, max: 50 }).withMessage('Valid quantity is required'),
  body('code').trim().notEmpty().withMessage('Coupon code is required'),
  handleValidationErrors,
];

const ticketValidation = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Ticket name is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be 0 or greater'),
  body('gstPercent').optional().isFloat({ min: 0, max: 100 }).withMessage('GST must be 0-100'),
  body('seatLimit').isInt({ min: 0 }).withMessage('Seat limit must be 0 or greater'),
  handleValidationErrors,
];

const couponValidation = [
  body('code').trim().isLength({ min: 2, max: 40 }).withMessage('Coupon code is required'),
  body('discountType').isIn(['percent', 'flat']).withMessage('Discount type must be percent or flat'),
  body('discountValue').isFloat({ min: 0 }).withMessage('Discount value must be non-negative'),
  body('expiryDate').isISO8601().withMessage('Valid expiry date is required'),
  body('usageLimit').optional().isInt({ min: 1 }).withMessage('Usage limit must be at least 1'),
  handleValidationErrors,
];

module.exports = {
  handleValidationErrors,
  loginValidation,
  createOrderValidation,
  verifyPaymentValidation,
  applyCouponValidation,
  ticketValidation,
  couponValidation,
};

