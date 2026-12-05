const express = require('express');
const router = express.Router();
const publicController = require('../controllers/publicController');
const { applyCouponValidation } = require('../middleware/validation');
const upload = require('../middleware/upload');

router.get('/event/live', publicController.getLiveEvent);
router.get('/event/:slug', publicController.getLiveEvent);
router.get('/theme', publicController.getPublicTheme);
router.post('/coupons/validate', applyCouponValidation, publicController.validateCoupon);
router.get('/registrations/:ticketCode', publicController.getRegistrationByTicketCode);
router.post('/upload', upload.single('file'), publicController.uploadAttendeeFile);

module.exports = router;

