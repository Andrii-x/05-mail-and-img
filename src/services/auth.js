import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { ACCESS_TOKEN_TTL, REFRESH_TOKEN_TTL } from '../constants/time.js';
import Session from '../models/session.js';

function signToken(userId, sessionId, tokenType, ttl) {
  return jwt.sign({ tokenType }, process.env.JWT_SECRET, {
    subject: String(userId),
    jwtid: String(sessionId),
    expiresIn: Math.floor(ttl / 1000),
  });
}

export async function createSession(userId) {
  const sessionId = new mongoose.Types.ObjectId();
  const now = Date.now();
  const session = new Session({
    _id: sessionId,
    userId,
    accessToken: signToken(userId, sessionId, 'access', ACCESS_TOKEN_TTL),
    refreshToken: signToken(userId, sessionId, 'refresh', REFRESH_TOKEN_TTL),
    accessTokenValidUntil: new Date(now + ACCESS_TOKEN_TTL),
    refreshTokenValidUntil: new Date(now + REFRESH_TOKEN_TTL),
  });

  await session.save();
  return session;
}

export function setSessionCookies(res, session) {
  const commonOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
  };

  res.cookie('sessionId', String(session._id), {
    ...commonOptions,
    expires: session.refreshTokenValidUntil,
  });
  res.cookie('accessToken', session.accessToken, {
    ...commonOptions,
    expires: session.accessTokenValidUntil,
  });
  res.cookie('refreshToken', session.refreshToken, {
    ...commonOptions,
    expires: session.refreshTokenValidUntil,
  });
}

export function clearSessionCookies(res) {
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
  };

  res.clearCookie('sessionId', options);
  res.clearCookie('accessToken', options);
  res.clearCookie('refreshToken', options);
}
