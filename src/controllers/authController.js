import bcrypt from 'bcrypt';
import createHttpError from 'http-errors';
import jwt from 'jsonwebtoken';
import User from '../models/user.js';
import { createAuthSession, refreshAuthSession, revokeAuthSession } from '../services/auth.js';
import sendEmail from '../utils/sendMail.js';

function publicUser(user) {
  return {
    id: user._id,
    email: user.email,
    username: user.username,
    avatar: user.avatar,
  };
}

export async function register(req, res) {
  const password = await bcrypt.hash(req.body.password, 10);
  const user = await User.create({ email: req.body.email.toLowerCase(), password });

  res.status(201).json({ user: publicUser(user) });
}

export async function login(req, res) {
  const user = await User.findOne({
    email: req.body.email.toLowerCase(),
  }).select('+password');
  const passwordIsValid =
    user && (await bcrypt.compare(req.body.password, user.password));

  if (!passwordIsValid) {
    throw createHttpError(401, 'Email or password is incorrect');
  }

  const session = await createAuthSession(user._id);
  res.cookie('refreshToken', session.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    expires: session.refreshTokenValidUntil,
    path: '/auth',
  });

  res.status(200).json({
    accessToken: session.accessToken,
    user: publicUser(user),
  });
}

export async function refresh(req, res) {
  const session = await refreshAuthSession(req.cookies?.refreshToken);
  res.cookie('refreshToken', session.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    expires: session.refreshTokenValidUntil,
    path: '/auth',
  });
  res.status(200).json({ accessToken: session.accessToken });
}

export async function logout(req, res) {
  await revokeAuthSession(req.cookies?.refreshToken);
  res.clearCookie('refreshToken', { path: '/auth' });
  res.status(204).end();
}

export async function requestResetEmail(req, res) {
  const user = await User.findOne({ email: req.body.email.toLowerCase() });
  const successMessage = { message: 'Password reset email sent successfully' };

  if (!user) {
    return res.status(200).json(successMessage);
  }

  const token = jwt.sign(
    { email: user.email, tokenType: 'password-reset' },
    process.env.JWT_SECRET,
    { subject: user._id.toString(), expiresIn: '15m' },
  );

  try {
    if (!process.env.FRONTEND_DOMAIN) {
      throw new Error('FRONTEND_DOMAIN is required');
    }

    const resetLink = `${process.env.FRONTEND_DOMAIN.replace(/\/$/, '')}/reset-password?token=${encodeURIComponent(token)}`;
    await sendEmail({
      to: user.email,
      subject: 'Reset your password',
      username: user.username,
      resetLink,
    });
  } catch (error) {
    throw createHttpError(
      500,
      'Failed to send the email, please try again later.',
      { cause: error },
    );
  }

  res.status(200).json(successMessage);
}

export async function resetPassword(req, res) {
  let payload;
  try {
    payload = jwt.verify(req.body.token, process.env.JWT_SECRET);
  } catch {
    throw createHttpError(401, 'Invalid or expired token');
  }

  if (
    payload.tokenType !== 'password-reset' ||
    typeof payload.sub !== 'string' ||
    typeof payload.email !== 'string'
  ) {
    throw createHttpError(401, 'Invalid or expired token');
  }

  const user = await User.findOne({ _id: payload.sub, email: payload.email });
  if (!user) {
    throw createHttpError(404, 'User not found');
  }

  user.password = await bcrypt.hash(req.body.password, 10);
  await user.save();

  res.status(200).json({ message: 'Password reset successfully' });
}