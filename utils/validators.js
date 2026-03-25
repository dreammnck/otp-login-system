/**
 * Utility functions for data validation
 */

/**
 * Validates a Thai phone number (10 digits, starts with 0)
 * @param {string} phone 
 * @returns {boolean}
 */
const isValidThaiPhone = (phone) => {
    const phoneRegex = /^0\d{9}$/;
    return phoneRegex.test(phone);
};

module.exports = {
    isValidThaiPhone
};
