const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { protectAdmin } = require('../middleware/auth');
const { paymentLimiter } = require('../middleware/rateLimit');
const {
  createOrderValidation,
  verifyPaymentValidation,
} = require('../middleware/validation');

// Rate-limited public Razorpay checkout endpoints
router.post('/create-order', paymentLimiter, createOrderValidation, paymentController.createOrder);
router.post('/verify', paymentLimiter, verifyPaymentValidation, paymentController.verifyPayment);
router.post('/mark-failed', paymentLimiter, paymentController.markPaymentFailed);

// Asynchronous Razorpay Webhook (verified via X-Razorpay-Signature on raw body)
router.post('/webhook', paymentController.handleWebhook);

// Admin-only refund trigger
router.post('/refund/:registrationId', protectAdmin, paymentController.refundRegistration);

module.exports = router;

