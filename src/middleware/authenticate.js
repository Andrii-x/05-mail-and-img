import createHttpError from 'http-errors';
import jwt from 'jsonwebtoken';
import Session from '../models/session.js';
import User from '../models/user.js';
import asyncHandler from '../utils/asyncHandler.js';

const authenticate = asyncHandler(async (req, res, next) => {
  const authorization = req.get('Authorization');
  const [scheme, bearerToken] = authorization
    ? authorization.split(' ')
    : [];
  const token = scheme === 'Bearer' ? bearerToken : req.cookies?.accessToken;

  if (!token) {
    throw createHttpError(401, 'Authorization token required');
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw createHttpError(401, 'Invalid or expired token');
  }

  if (payload.tokenType !== 'access' || !payload.jti) {
    throw createHttpError(401, 'Invalid or expired token');
  }

  const session = await Session.findOne({
    _id: payload.jti,
    userId: payload.sub,
    accessToken: token,
    accessTokenValidUntil: { $gt: new Date() },
  });
  if (!session) {
    throw createHttpError(401, 'Invalid or expired token');
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    throw createHttpError(401, 'User not found');
  }

  req.user = user;
  next();
});

export default authenticate;