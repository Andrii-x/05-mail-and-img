import createHttpError from 'http-errors';
import User from '../models/user.js';
import saveFileToCloudinary from '../utils/saveFileToCloudinary.js';

export async function updateUserAvatar(req, res) {
  if (!req.file) {
    throw createHttpError(400, 'No file');
  }

  const uploadedImage = await saveFileToCloudinary(
    req.file.buffer,
    req.user._id,
  );
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { avatar: uploadedImage.secure_url },
    { returnDocument: 'after', runValidators: true },
  );

  if (!user) {
    throw createHttpError(404, 'User not found');
  }

  res.status(200).json({ url: user.avatar });
}