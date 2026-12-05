const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protectAdmin } = require('../middleware/auth');
const { loginValidation } = require('../middleware/validation');
const { authLimiter } = require('../middleware/rateLimit');

router.post('/login', authLimiter, loginValidation, authController.login);
router.get('/me', protectAdmin, authController.getMe);

module.exports = router;

