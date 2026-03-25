/**
 * User Service - Handles User data and Database interactions
 */

const { Pool } = require('pg');
const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/otp_login_db'
});

/**
 * Upsert User (Auto-Registration)
 * If the user exists, it returns the user object.
 * If not, it creates a new user.
 * @param {string} phone 
 * @returns {Object} User Object
 */
const upsertUser = async (phone) => {
    const query = `
        INSERT INTO users (phone, created_at, updated_at)
        VALUES ($1, NOW(), NOW())
        ON CONFLICT (phone)
        DO UPDATE SET updated_at = NOW()
        RETURNING id, phone, created_at, updated_at;
    `;
    const values = [phone];

    try {
        const result = await pool.query(query, values);
        return result.rows[0];
    } catch (error) {
        console.error('Database Upsert error:', error);
        throw new Error('Failed to create or update user');
    }
};

module.exports = {
    upsertUser
};
