import express from 'express';
import * as authController from '../controllers/authController.js';
import validateBody from '../middleware/validateBody.js';
import asyncHandler from '../utils/asyncHandler.js';
const {
  registerSchema,
  loginSchema,
  requestResetEmailSchema,
  resetPasswordSchema,
} from '../validations/authValidation.js';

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
router.post('/refresh', asyncHandler(authController.refresh));
router.post('/logout', asyncHandler(authController.logout));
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

export default router;