/**
 * Rate Limiter Middleware (Redis-based concept)
 * Limits the number of requests to the Verify API per IP
 */

const Redis = require('ioredis');
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

/**
 * Basic Rate Limiter Middleware
 * @param {Object} req 
 * @param {Object} res 
 * @param {Function} next 
 */
const rateLimiter = async (req, res, next) => {
    const ip = req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    const key = `rate_limit:${ip}`;
    const limit = 20; // max requests
    const duration = 60; // seconds

    try {
        const requests = await redis.incr(key);

        if (requests === 1) {
            await redis.expire(key, duration);
        }

        if (requests > limit) {
            return res.status(429).json({
                success: false,
                message: 'Too many requests. Please try again later.'
            });
        }

        next();
    } catch (error) {
        console.error('Rate limiter error:', error);
        // Fallback to allow request if Redis fails
        next();
    }
};

module.exports = rateLimiter;
