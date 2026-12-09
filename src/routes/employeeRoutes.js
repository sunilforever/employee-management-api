const express = require('express');
const controller = require('../controllers/employeeController');
const validate = require('../middleware/validate');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');
const { createEmployeeRules, updateEmployeeRules, idRule, listRules } = require('../validators/employeeValidator');

const router = express.Router();
router.use(requireAuth);
router.post('/', requireRole('admin'), createEmployeeRules, validate, controller.createEmployee);
router.get('/', listRules, validate, controller.listEmployees);
router.get('/:id', idRule, validate, controller.getEmployee);
router.put('/:id', requireRole('admin'), updateEmployeeRules, validate, controller.updateEmployee);
router.patch('/:id', requireRole('admin'), updateEmployeeRules, validate, controller.updateEmployee);
router.delete('/:id', requireRole('admin'), idRule, validate, controller.deleteEmployee);

module.exports = router;
