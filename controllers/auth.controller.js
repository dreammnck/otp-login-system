/**
 * Auth Controller - Manages OTP and Login Logic
 */

const { isValidThaiPhone } = require('../utils/validators');
const otpService = require('../services/otp.service');
const userService = require('../services/user.service');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

/**
 * Request OTP Controller
 */
const requestOTP = async (req, res) => {
    const { phone_number } = req.body;

    if (!isValidThaiPhone(phone_number)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid phone number format. Must be a 10-digit Thai number starting with 0.'
        });
    }

    try {
        const response = await otpService.requestOTP(phone_number);
        if (response.success) {
            return res.status(200).json(response);
        } else {
            return res.status(429).json(response);
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'An error occurred while requesting OTP.'
        });
    }
};

/**
 * Verify OTP Controller
 */
const verifyOTP = async (req, res) => {
    const { phone_number, otp } = req.body;

    if (!phone_number || !otp) {
        return res.status(400).json({
            success: false,
            message: 'Phone number and OTP are required.'
        });
    }

    try {
        const response = await otpService.verifyOTP(phone_number, otp);

        if (response.success) {
            // Auto-Registration (Upsert)
            const user = await userService.upsertUser(phone_number);

            // Generate JWT
            const token = jwt.sign({ id: user.id, phone: user.phone }, JWT_SECRET, { expiresIn: '24h' });

            return res.status(200).json({
                success: true,
                message: 'Login successful',
                user,
                token
            });
        } else {
            return res.status(401).json(response);
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'An error occurred while verifying OTP.'
        });
    }
};

module.exports = {
    requestOTP,
    verifyOTP
};
