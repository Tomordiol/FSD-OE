const crypto = require('crypto');

/**
 * Generate a readable, collision-resistant business identifier.
 * @param {string} prefix - Prefix such as 'REQ', 'REC', or 'EWC-CTR'
 * @returns {string}
 */
const generateBusinessId = (prefix) => {
  const year = new Date().getFullYear();
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${year}-${randomPart}`;
};

module.exports = { generateBusinessId };
