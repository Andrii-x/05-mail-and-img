import createHttpError from 'http-errors';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { ACCESS_TOKEN_TTL, REFRESH_TOKEN_TTL } from '../constants/time.js';
import Session from '../models/session.js';

function signToken(userId, sessionId, tokenType, expiresIn) {
  return jwt.sign({ tokenType }, process.env.JWT_SECRET, {
    subject: String(userId),
    jwtid: String(sessionId),
    expiresIn: Math.floor(expiresIn / 1000),
  });
}

export async function createAuthSession(userId) {
  const sessionId = new mongoose.Types.ObjectId();
  const now = Date.now();
  const accessTokenValidUntil = new Date(now + ACCESS_TOKEN_TTL);
  const refreshTokenValidUntil = new Date(now + REFRESH_TOKEN_TTL);
  const accessToken = signToken(
    userId,
    sessionId,
    'access',
    ACCESS_TOKEN_TTL,
  );
  const refreshToken = signToken(
    userId,
    sessionId,
    'refresh',
    REFRESH_TOKEN_TTL,
  );

  await Session.create({
    _id: sessionId,
    userId,
    accessToken,
    refreshToken,
    accessTokenValidUntil,
    refreshTokenValidUntil,
  });

  return { accessToken, refreshToken, refreshTokenValidUntil };
}

export async function refreshAuthSession(refreshToken) {
  let payload;
  try {
    payload = jwt.verify(refreshToken, process.env.JWT_SECRET);
  } catch {
    throw createHttpError(401, 'Invalid or expired refresh token');
  }

  if (payload.tokenType !== 'refresh' || !payload.jti || !payload.sub) {
    throw createHttpError(401, 'Invalid or expired refresh token');
  }

  const session = await Session.findOne({
    _id: payload.jti,
    userId: payload.sub,
    refreshToken,
    refreshTokenValidUntil: { $gt: new Date() },
  });
  if (!session) {
    throw createHttpError(401, 'Invalid or expired refresh token');
  }

  await Session.deleteOne({ _id: session._id });
  return createAuthSession(session.userId);
}

export async function revokeAuthSession(refreshToken) {
  if (!refreshToken) return;

  try {
    const payload = jwt.verify(refreshToken, process.env.JWT_SECRET);
    if (payload.jti) {
      await Session.deleteOne({ _id: payload.jti });
    }
  } catch {
    return;
  }
}