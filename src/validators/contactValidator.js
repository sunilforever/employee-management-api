const { body, param, query } = require('express-validator');

const createContactRules = [
  body('name').trim().notEmpty().withMessage('name is required').isLength({ max: 150 }),
  body('email').trim().notEmpty().withMessage('email is required').isEmail().withMessage('A valid email is required').normalizeEmail().isLength({ max: 255 }),
  body('phone').optional({ nullable: true }).trim().isLength({ max: 20 }),
  body('subject').trim().notEmpty().withMessage('subject is required').isLength({ max: 255 }),
  body('message').trim().notEmpty().withMessage('message is required').isLength({ min: 5, max: 10000 })
];

const contactIdRule = [
  param('id').isInt({ min: 1 }).withMessage('Contact message id must be a positive integer')
];

const updateContactStatusRules = [
  ...contactIdRule,
  body('status').isIn(['new', 'read', 'replied', 'archived'])
    .withMessage('status must be one of: new, read, replied, archived')
];

const listContactRules = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(['new', 'read', 'replied', 'archived']),
  query('search').optional().trim().isLength({ max: 100 })
];

module.exports = {
  createContactRules,
  contactIdRule,
  updateContactStatusRules,
  listContactRules
};
