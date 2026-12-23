import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import env from '../config/env.js';
import { COOKIE_REFRESH } from './constants.js';

/**
 * Access token: short-lived (15 min), returned in the response body.
 * Refresh token: long-lived (7 days), stored hashed in DB, sent as an
 * httpOnly cookie. On refresh we rotate: old token is revoked, new one issued.
 */

export function signAccessToken(payload) {
  return jwt.sign(payload, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpiresIn,
  });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.jwt.accessSecret);
}

export function signRefreshToken(payload) {
  return jwt.sign(payload, env.jwt.refreshSecret, {
    expiresIn: env.jwt.refreshExpiresIn,
  });
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, env.jwt.refreshSecret);
}

/**
 * Hash a raw refresh token before storing it in the DB, so a DB leak does not
 * expose usable refresh tokens.
 */
export function hashToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

/**
 * Create a random opaque token (used for email verification and password reset).
 * Stored hashed in the DB, the raw value is emailed to the user.
 */
export function generateOpaqueToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

export function hashOpaqueToken(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

/** Cookie options for the refresh token. */
export function refreshCookieOptions() {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/api/v1/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };
}

export { COOKIE_REFRESH };
