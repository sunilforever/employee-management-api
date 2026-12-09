const express = require('express');
const rateLimit = require('express-rate-limit');
const controller = require('../controllers/authController');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/authMiddleware');
const { signupRules, loginRules, changePasswordRules } = require('../validators/authValidator');

const router = express.Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' }
});

router.post('/signup', authLimiter, signupRules, validate, controller.signup);
router.post('/login', authLimiter, loginRules, validate, controller.login);
router.post('/refresh', controller.refresh);
router.get('/me', requireAuth, controller.me);
router.post('/logout', controller.logout);
router.patch('/change-password', requireAuth, changePasswordRules, validate, controller.changePassword);

module.exports = router;
