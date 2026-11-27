const express = require('express');
const controller = require('../controllers/employeeController');
const validate = require('../middleware/validate');
const { createEmployeeRules, updateEmployeeRules, idRule, listRules } = require('../validators/employeeValidator');

const router = express.Router();
router.post('/', createEmployeeRules, validate, controller.createEmployee);
router.get('/', listRules, validate, controller.listEmployees);
router.get('/:id', idRule, validate, controller.getEmployee);
router.put('/:id', updateEmployeeRules, validate, controller.updateEmployee);
router.patch('/:id', updateEmployeeRules, validate, controller.updateEmployee);
router.delete('/:id', idRule, validate, controller.deleteEmployee);

module.exports = router;
