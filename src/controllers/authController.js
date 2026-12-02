import { readFile } from 'node:fs/promises';
import bcrypt from 'bcrypt';
import createHttpError from 'http-errors';
import Handlebars from 'handlebars';
import jwt from 'jsonwebtoken';
import Session from '../models/session.js';
import User from '../models/user.js';
import {
  clearSessionCookies,
  createSession,
  setSessionCookies,
} from '../services/auth.js';
import { sendEmail } from '../utils/sendMail.js';

export async function registerUser(req, res) {
  const email = req.body.email.toLowerCase();
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw createHttpError(400, 'Email is already registered');
  }

  const password = await bcrypt.hash(req.body.password, 10);
  const user = await User.create({ email, password });
  const session = await createSession(user._id);
  setSessionCookies(res, session);

  res.status(201).json(user);
}

export async function loginUser(req, res) {
  const email = req.body.email.toLowerCase();
  const user = await User.findOne({ email }).select('+password');
  const passwordIsValid =
    user && (await bcrypt.compare(req.body.password, user.password));

  if (!passwordIsValid) {
    throw createHttpError(401, 'Email or password is incorrect');
  }

  await Session.deleteMany({ userId: user._id });
  const session = await createSession(user._id);
  setSessionCookies(res, session);

  res.status(200).json(user);
}

export async function logoutUser(req, res) {
  const { sessionId } = req.cookies;
  if (sessionId) {
    await Session.findByIdAndDelete(sessionId);
  }

  clearSessionCookies(res);
  res.status(204).end();
}

export async function refreshUserSession(req, res) {
  const { sessionId, refreshToken } = req.cookies;
  if (!sessionId || !refreshToken) {
    clearSessionCookies(res);
    throw createHttpError(401, 'Session cookies are required');
  }

  const currentSession = await Session.findOne({
    _id: sessionId,
    refreshToken,
  });
  if (!currentSession) {
    clearSessionCookies(res);
    throw createHttpError(401, 'Invalid or expired session');
  }

  let payload;
  try {
    payload = jwt.verify(refreshToken, process.env.JWT_SECRET);
  } catch {
    await Session.deleteOne({ _id: currentSession._id });
    clearSessionCookies(res);
    throw createHttpError(401, 'Invalid or expired session');
  }

  if (
    payload.tokenType !== 'refresh' ||
    payload.sub !== String(currentSession.userId) ||
    payload.jti !== String(currentSession._id) ||
    currentSession.refreshTokenValidUntil <= new Date()
  ) {
    await Session.deleteOne({ _id: currentSession._id });
    clearSessionCookies(res);
    throw createHttpError(401, 'Invalid or expired session');
  }

  await Session.deleteOne({ _id: currentSession._id });
  const newSession = await createSession(currentSession.userId);
  setSessionCookies(res, newSession);
  res.status(200).json({ message: 'Session refreshed successfully' });
}

export async function requestResetEmail(req, res) {
  const email = req.body.email.toLowerCase();
  const user = await User.findOne({ email });
  const successMessage = {
    message: 'Password reset email sent successfully',
  };

  if (!user) {
    return res.status(200).json(successMessage);
  }

  const resetToken = jwt.sign(
    { email: user.email, tokenType: 'password-reset' },
    process.env.JWT_SECRET,
    { subject: user._id.toString(), expiresIn: '15m' },
  );

  try {
    if (!process.env.FRONTEND_DOMAIN) {
      throw new Error('FRONTEND_DOMAIN is required');
    }

    const resetLink = `${process.env.FRONTEND_DOMAIN}/reset-password?token=${resetToken}`;
    const template = await readFile(
      new URL('../templates/reset-password-email.html', import.meta.url),
      'utf8',
    );
    const html = Handlebars.compile(template)({
      username: user.username,
      resetLink,
    });

    await sendEmail({
      from: process.env.SMTP_FROM,
      to: user.email,
      subject: 'Reset your password',
      html,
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

  const user = await User.findOne({
    _id: payload.sub,
    email: payload.email.toLowerCase(),
  });
  if (!user) {
    throw createHttpError(404, 'User not found');
  }

  user.password = await bcrypt.hash(req.body.password, 10);
  await user.save();

  res.status(200).json({ message: 'Password reset successfully' });
}
