/**
 * OTP Service - Handles OTP storage, generation, verification, and limits
 */

const Redis = require('ioredis');
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

const EXPIRY_TIME = 5 * 60; // 5 minutes
const RETRY_LIMIT = 3;
const HOURLY_LIMIT = 5;
const COOLDOWN_TIME = 60; // seconds

/**
 * Generate 6-digit OTP
 * @returns {string} 
 */
const generateOTP = () => {
    const otp = Math.floor(100000 + Math.random() * 900000);
    return otp.toString();
};

/**
 * Request OTP
 * @param {string} phone 
 * @returns {Object} {success, message, code}
 */
const requestOTP = async (phone) => {
    const hourlyKey = `otp_hourly_limit:${phone}`;
    const cooldownKey = `otp_cooldown:${phone}`;
    const otpKey = `otp:${phone}`;

    try {
        // Check Hourly Limit
        const hourlyRequests = await redis.get(hourlyKey) || 0;
        if (parseInt(hourlyRequests) >= HOURLY_LIMIT) {
            return {
                success: false,
                message: 'You have exceeded the OTP request limit. Please try again in an hour.'
            };
        }

        // Check Cooldown
        const inCooldown = await redis.get(cooldownKey);
        if (inCooldown) {
            return {
                success: false,
                message: 'Please wait 60 seconds before requesting a new OTP.'
            };
        }

        // Generate and Save OTP
        const otp = generateOTP();
        await redis.set(otpKey, otp, 'EX', EXPIRY_TIME);
        await redis.set(cooldownKey, 'true', 'EX', COOLDOWN_TIME);
        
        // Update Hourly Count
        const currentHourlyCount = await redis.incr(hourlyKey);
        if (currentHourlyCount === 1) {
            await redis.expire(hourlyKey, 3600); // 1 hour TTL
        }

        // In Production: Call SMS Gateway (Mock for now)
        console.log(`[SMS Gateway] Sending OTP ${otp} to ${phone}`);

        return {
            success: true,
            message: 'OTP sent successfully'
        };
    } catch (error) {
        console.error('OTP Request error:', error);
        throw new Error('Failed to request OTP');
    }
};

/**
 * Verify OTP
 * @param {string} phone 
 * @param {string} otp 
 * @returns {Object} {success, message}
 */
const verifyOTP = async (phone, otp) => {
    const otpKey = `otp:${phone}`;
    const attemptsKey = `otp_attempts:${phone}`;

    try {
        const storedOTP = await redis.get(otpKey);
        if (!storedOTP) {
            return {
                success: false,
                message: 'OTP has expired. Please request a new one.'
            };
        }

        if (storedOTP === otp) {
            // Correct OTP: Clear OTP and Attempts
            await redis.del(otpKey);
            await redis.del(attemptsKey);
            return {
                success: true,
                message: 'Verification successful'
            };
        } else {
            // Wrong OTP: Increment attempts
            const attempts = await redis.incr(attemptsKey);
            if (attempts === 1) {
                await redis.expire(attemptsKey, EXPIRY_TIME);
            }

            if (attempts >= RETRY_LIMIT) {
                await redis.del(otpKey);
                await redis.del(attemptsKey);
                return {
                    success: false,
                    message: 'Maximum attempts reached. OTP has been invalidated. Please request a new one.'
                };
            }

            return {
                success: false,
                message: `Invalid OTP. You have ${RETRY_LIMIT - attempts} attempts left.`
            };
        }
    } catch (error) {
        console.error('OTP Verification error:', error);
        throw new Error('Failed to verify OTP');
    }
};

module.exports = {
    requestOTP,
    verifyOTP
};
