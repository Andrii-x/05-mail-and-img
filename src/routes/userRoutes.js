const express = require('express');
const userController = require('../controllers/userController');
const authenticate = require('../middleware/authenticate');
const upload = require('../middleware/multer');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.patch(
  '/me/avatar',
  authenticate,
  upload.single('avatar'),
  asyncHandler(userController.updateUserAvatar),
);

module.exports = router;