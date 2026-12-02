import express from 'express';
import { updateUserAvatar } from '../controllers/userController.js';
import authenticate from '../middleware/authenticate.js';
import upload from '../middleware/multer.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = express.Router();

router.patch(
  '/me/avatar',
  authenticate,
  upload.single('avatar'),
  asyncHandler(updateUserAvatar),
);

export default router;