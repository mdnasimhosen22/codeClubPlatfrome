import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { verifyAccessToken } from '../utils/jwt.js';
import { User } from '../models/User.js';
import { USER_STATUS } from '../utils/constants.js';

/**
 * Authentication middleware. Reads `Authorization: Bearer <accessToken>`,
 * verifies it, loads the user (excluding soft-deleted), and attaches it to
 * `req.user`. Anonymous access is allowed when `optional` is true.
 */
export function authenticate({ optional = false } = {}) {
  return asyncHandler(async (req, res, next) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      if (optional) return next();
      throw ApiError.unauthorized('Authentication required');
    }

    const token = header.slice(7);
    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch (e) {
      throw ApiError.unauthorized('Invalid or expired token');
    }

    const user = await User.findOne({ _id: payload.sub, deletedAt: null }).select('+password');
    if (!user) {
      throw ApiError.unauthorized('Account no longer exists');
    }
    if (user.status === USER_STATUS.SUSPENDED) {
      throw ApiError.forbidden('Your account has been suspended');
    }

    req.user = user;
    next();
  });
}

/** Require a fully verified AND approved account (active member). */
export function requireActive(req, res, next) {
  if (!req.user) return next(ApiError.unauthorized());
  if (req.user.status === USER_STATUS.PENDING_VERIFICATION) {
    return next(ApiError.forbidden('Please verify your email address'));
  }
  if (req.user.status === USER_STATUS.PENDING_APPROVAL) {
    return next(ApiError.forbidden('Your account is awaiting approval by an administrator'));
  }
  next();
}

export default authenticate;
