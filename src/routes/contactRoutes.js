const express = require('express');
const controller = require('../controllers/contactController');
const validate = require('../middleware/validate');
const {
  createContactRules,
  contactIdRule,
  updateContactStatusRules,
  listContactRules
} = require('../validators/contactValidator');

const router = express.Router();

// Public endpoint: website visitors can submit a contact enquiry.
router.post('/', createContactRules, validate, controller.createContact);

// These management endpoints should be protected by your admin authentication middleware.
router.get('/', listContactRules, validate, controller.listContacts);
router.get('/:id', contactIdRule, validate, controller.getContact);
router.patch('/:id/status', updateContactStatusRules, validate, controller.updateContactStatus);
router.delete('/:id', contactIdRule, validate, controller.deleteContact);

module.exports = router;
