const { body } = require('express-validator');

const registerValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters.'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required.')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long.'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required.')
    .matches(/^[0-9+\-\s()]{10,15}$/)
    .withMessage('Please provide a valid phone number (10-15 digits).'),
  body('role')
    .optional()
    .isIn(['citizen'])
    .withMessage('Public registration only supports the citizen role. Staff accounts are provisioned by administrators.'),
  body('address').optional().trim().isLength({ max: 250 }).withMessage('Address cannot exceed 250 characters.'),
  body('city').optional().trim().isLength({ max: 100 }).withMessage('City cannot exceed 100 characters.'),
  body('pinCode')
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^\d{5,6}$/)
    .withMessage('PIN code must be 5 or 6 digits.'),
];

const loginValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.'),
];

module.exports = {
  registerValidator,
  loginValidator,
};
