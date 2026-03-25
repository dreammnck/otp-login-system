/**
 * Auth Routes - Routing for Authentication API
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const rateLimiter = require('../middlewares/rateLimiter');

/**
 * @route POST /api/auth/request-otp
 * @desc Request OTP for a phone number
 * @access Public
 */
router.post('/request-otp', authController.requestOTP);

/**
 * @route POST /api/auth/verify-otp
 * @desc Verify OTP and Login/Register
 * @access Public (with rate limiting)
 */
router.post('/verify-otp', rateLimiter, authController.verifyOTP);

module.exports = router;
