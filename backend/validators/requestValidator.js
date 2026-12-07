const { body } = require('express-validator');
const { ITEM_TYPES, ITEM_CONDITIONS } = require('../utils/constants');

const createRequestValidator = [
  body('itemType')
    .trim()
    .notEmpty()
    .withMessage('Electronic item type is required.')
    .isIn(ITEM_TYPES)
    .withMessage(`Item type must be one of: ${ITEM_TYPES.join(', ')}.`),
  body('itemName')
    .trim()
    .notEmpty()
    .withMessage('Item name is required.')
    .isLength({ min: 2, max: 120 })
    .withMessage('Item name must be between 2 and 120 characters.'),
  body('quantity')
    .notEmpty()
    .withMessage('Quantity is required.')
    .isInt({ min: 1, max: 1000 })
    .withMessage('Quantity must be a positive integer between 1 and 1000.')
    .toInt(),
  body('condition')
    .trim()
    .notEmpty()
    .withMessage('Item condition is required.')
    .isIn(ITEM_CONDITIONS)
    .withMessage(`Condition must be one of: ${ITEM_CONDITIONS.join(', ')}.`),
  body('pickupAddress')
    .trim()
    .notEmpty()
    .withMessage('Pickup address is required.')
    .isLength({ min: 5, max: 300 })
    .withMessage('Pickup address must be between 5 and 300 characters.'),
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
  body('centreId')
    .trim()
    .notEmpty()
    .withMessage('Collection centre selection is required.')
    .isMongoId()
    .withMessage('Invalid collection centre ID.'),
  body('preferredDate')
    .notEmpty()
    .withMessage('Preferred collection date is required.')
    .isISO8601()
    .withMessage('Preferred collection date must be a valid date.')
    .custom((value) => {
      const selected = new Date(value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selected < today) {
        throw new Error('Preferred collection date cannot be in the past.');
      }
      return true;
    }),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters.'),
];

const updateStatusValidator = [
  body('status')
    .trim()
    .notEmpty()
    .withMessage('New status is required.')
    .isIn(['Pickup Scheduled', 'Collected', 'Completed'])
    .withMessage('Status must be one of: Pickup Scheduled, Collected, Completed.'),
  body('remarks')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Remarks cannot exceed 500 characters.'),
];

const rejectRequestValidator = [
  body('remarks')
    .trim()
    .notEmpty()
    .withMessage('Please provide a reason/remarks when rejecting a request.')
    .isLength({ max: 500 })
    .withMessage('Remarks cannot exceed 500 characters.'),
];

module.exports = {
  createRequestValidator,
  updateStatusValidator,
  rejectRequestValidator,
};
