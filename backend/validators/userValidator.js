const { body } = require('express-validator');
const { USER_ROLES } = require('../utils/constants');

const updateProfileValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters.'),
  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9+\-\s()]{10,15}$/)
    .withMessage('Please provide a valid phone number (10-15 digits).'),
  body('address')
    .optional()
    .trim()
    .isLength({ max: 250 })
    .withMessage('Address cannot exceed 250 characters.'),
  body('city')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('City cannot exceed 100 characters.'),
  body('pinCode')
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^\d{5,6}$/)
    .withMessage('PIN code must be 5 or 6 digits.'),
];

const adminCreateUserValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters.'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required.')
    .isEmail()
    .withMessage('Valid email is required.')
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
    .withMessage('Valid phone number is required.'),
  body('role')
    .trim()
    .notEmpty()
    .withMessage('Role is required.')
    .isIn(USER_ROLES)
    .withMessage(`Role must be one of: ${USER_ROLES.join(', ')}.`),
  body('assignedCentre')
    .optional({ nullable: true, checkFalsy: true })
    .isMongoId()
    .withMessage('Invalid collection centre ID.'),
];

const adminUpdateUserValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters.'),
  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9+\-\s()]{10,15}$/)
    .withMessage('Valid phone number is required.'),
  body('role')
    .optional()
    .isIn(USER_ROLES)
    .withMessage(`Role must be one of: ${USER_ROLES.join(', ')}.`),
  body('assignedCentre')
    .optional({ nullable: true, checkFalsy: true })
    .isMongoId()
    .withMessage('Invalid collection centre ID.'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean.'),
];

module.exports = {
  updateProfileValidator,
  adminCreateUserValidator,
  adminUpdateUserValidator,
};
