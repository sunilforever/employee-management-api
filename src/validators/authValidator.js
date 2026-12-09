const { body } = require('express-validator');

const signupRules = [
  body('full_name').trim().isLength({ min: 2, max: 150 }).withMessage('Full name must be 2 to 150 characters'),
  body('email').trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').isString().isLength({ min: 12, max: 128 }).withMessage('Password must be 12 to 128 characters')
    .matches(/[a-z]/).withMessage('Password must contain a lowercase letter')
    .matches(/[A-Z]/).withMessage('Password must contain an uppercase letter')
    .matches(/[0-9]/).withMessage('Password must contain a number')
    .matches(/[^A-Za-z0-9]/).withMessage('Password must contain a special character')
];

const loginRules = [
  body('email').trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').isString().notEmpty().withMessage('Password is required')
];

const changePasswordRules = [
  body('current_password').isString().notEmpty().withMessage('Current password is required'),
  body('new_password').isString().isLength({ min: 12, max: 128 }).withMessage('New password must be 12 to 128 characters')
    .matches(/[a-z]/).withMessage('Password must contain a lowercase letter')
    .matches(/[A-Z]/).withMessage('Password must contain an uppercase letter')
    .matches(/[0-9]/).withMessage('Password must contain a number')
    .matches(/[^A-Za-z0-9]/).withMessage('Password must contain a special character')
];

module.exports = { signupRules, loginRules, changePasswordRules };
