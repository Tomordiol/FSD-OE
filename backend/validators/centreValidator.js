const { body } = require('express-validator');
const { ITEM_TYPES, CENTRE_STATUSES } = require('../utils/constants');

const centreValidator = [
  body('centreName')
    .trim()
    .notEmpty()
    .withMessage('Collection centre name is required.')
    .isLength({ min: 3, max: 150 })
    .withMessage('Centre name must be between 3 and 150 characters.'),
  body('centreId')
    .optional()
    .trim()
    .isLength({ min: 3, max: 40 })
    .withMessage('Centre ID must be between 3 and 40 characters.'),
  body('address')
    .trim()
    .notEmpty()
    .withMessage('Centre address is required.')
    .isLength({ min: 5, max: 300 })
    .withMessage('Address must be between 5 and 300 characters.'),
  body('city')
    .trim()
    .notEmpty()
    .withMessage('City is required.')
    .isLength({ min: 2, max: 100 })
    .withMessage('City must be between 2 and 100 characters.'),
  body('pinCode')
    .trim()
    .notEmpty()
    .withMessage('PIN code is required.')
    .matches(/^\d{5,6}$/)
    .withMessage('PIN code must be a valid 5 or 6 digit code.'),
  body('contactNumber')
    .trim()
    .notEmpty()
    .withMessage('Contact phone number is required.')
    .matches(/^[0-9+\-\s()]{10,15}$/)
    .withMessage('Please provide a valid contact phone number (10-15 digits).'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Centre email is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('operatingHours')
    .trim()
    .notEmpty()
    .withMessage('Operating hours are required.')
    .isLength({ max: 120 })
    .withMessage('Operating hours cannot exceed 120 characters.'),
  body('acceptedCategories')
    .isArray({ min: 1 })
    .withMessage('Select at least one accepted e-waste category.')
    .custom((categories) => {
      const invalid = categories.filter((c) => !ITEM_TYPES.includes(c));
      if (invalid.length > 0) {
        throw new Error(`Invalid categories: ${invalid.join(', ')}`);
      }
      return true;
    }),
  body('status')
    .optional()
    .isIn(CENTRE_STATUSES)
    .withMessage(`Status must be one of: ${CENTRE_STATUSES.join(', ')}.`),
];

module.exports = { centreValidator };
