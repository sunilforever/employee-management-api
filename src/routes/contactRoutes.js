const express = require('express');
const controller = require('../controllers/contactController');
const validate = require('../middleware/validate');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');
const {
  createContactRules,
  contactIdRule,
  updateContactStatusRules,
  listContactRules
} = require('../validators/contactValidator');

const router = express.Router();
router.post('/', createContactRules, validate, controller.createContact);
router.use(requireAuth, requireRole('admin'));
router.get('/', listContactRules, validate, controller.listContacts);
router.get('/:id', contactIdRule, validate, controller.getContact);
router.patch('/:id/status', updateContactStatusRules, validate, controller.updateContactStatus);
router.delete('/:id', contactIdRule, validate, controller.deleteContact);

module.exports = router;
