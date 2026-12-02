import { Router } from 'express';
import {
  registerUser,
  loginUser,
  logoutUser,
  refreshUserSession,
  requestResetEmail,
  resetPassword,
} from '../controllers/authController.js';
import asyncHandler from '../utils/asyncHandler.js';
import { celebrate } from 'celebrate';

const {
  registerUserSchema,
  loginUserSchema,
  requestResetEmailSchema,
  resetPasswordSchema,
} from '../validations/authValidation.js';

const router = Router();

router.post(
  '/auth/register',
  celebrate(registerUserSchema),
  asyncHandler(registerUser),
);
router.post(
  '/auth/login',
  celebrate(loginUserSchema),
  asyncHandler(loginUser),
);
router.post('/auth/refresh', asyncHandler(refreshUserSession));
router.post('/auth/logout', asyncHandler(logoutUser));
router.post(
  '/auth/request-reset-email',
  celebrate(requestResetEmailSchema),
  asyncHandler(requestResetEmail),
);
router.post(
  '/auth/reset-password',
  celebrate(resetPasswordSchema),
  asyncHandler(resetPassword),
);

export default router;