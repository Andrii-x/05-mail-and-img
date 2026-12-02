const express = require('express');
const authController = require('../controllers/authController');
const validateBody = require('../middleware/validateBody');
const asyncHandler = require('../utils/asyncHandler');
const {
  registerSchema,
  loginSchema,
  requestResetEmailSchema,
  resetPasswordSchema,
} = require('../validations/authValidation');

const router = express.Router();

router.post(
  '/register',
  validateBody(registerSchema),
  asyncHandler(authController.register),
);
router.post(
  '/login',
  validateBody(loginSchema),
  asyncHandler(authController.login),
);
router.post(
  '/request-reset-email',
  validateBody(requestResetEmailSchema),
  asyncHandler(authController.requestResetEmail),
);
router.post(
  '/reset-password',
  validateBody(resetPasswordSchema),
  asyncHandler(authController.resetPassword),
);

module.exports = router;