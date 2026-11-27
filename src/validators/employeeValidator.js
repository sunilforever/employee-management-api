const { body, param, query } = require('express-validator');

const createEmployeeRules = [
  body('first_name').trim().notEmpty().withMessage('first_name is required').isLength({ max: 100 }),
  body('last_name').trim().notEmpty().withMessage('last_name is required').isLength({ max: 100 }),
  body('email').trim().notEmpty().isEmail().withMessage('A valid email is required').normalizeEmail().isLength({ max: 255 }),
  body('phone').optional({ nullable: true }).trim().isLength({ max: 30 }),
  body('department').optional({ nullable: true }).trim().isLength({ max: 100 }),
  body('job_title').optional({ nullable: true }).trim().isLength({ max: 100 }),
  body('salary').optional({ nullable: true }).isFloat({ min: 0 }).withMessage('salary must be zero or greater'),
  body('hire_date').optional({ nullable: true }).isISO8601({ strict: true }).withMessage('hire_date must be YYYY-MM-DD')
];

const updateEmployeeRules = [
  param('id').isInt({ min: 1 }).withMessage('Employee id must be a positive integer'),
  body().custom((value) => Object.keys(value).length > 0).withMessage('Provide at least one field to update'),
  body('first_name').optional().trim().notEmpty().isLength({ max: 100 }),
  body('last_name').optional().trim().notEmpty().isLength({ max: 100 }),
  body('email').optional().trim().isEmail().normalizeEmail().isLength({ max: 255 }),
  body('phone').optional({ nullable: true }).trim().isLength({ max: 30 }),
  body('department').optional({ nullable: true }).trim().isLength({ max: 100 }),
  body('job_title').optional({ nullable: true }).trim().isLength({ max: 100 }),
  body('salary').optional({ nullable: true }).isFloat({ min: 0 }),
  body('hire_date').optional({ nullable: true }).isISO8601({ strict: true })
];

const idRule = [param('id').isInt({ min: 1 }).withMessage('Employee id must be a positive integer')];
const listRules = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('department').optional().trim().isLength({ max: 100 }),
  query('search').optional().trim().isLength({ max: 100 })
];

module.exports = { createEmployeeRules, updateEmployeeRules, idRule, listRules };
