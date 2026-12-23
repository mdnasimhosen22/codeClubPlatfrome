import ApiError from '../utils/ApiError.js';
import env from '../config/env.js';
import { User } from '../models/User.js';
import { RefreshToken } from '../models/RefreshToken.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
  hashOpaqueToken,
  generateOpaqueToken,
  COOKIE_REFRESH,
  refreshCookieOptions,
} from '../utils/jwt.js';
import { USER_STATUS, MAX_LOGIN_ATTEMPTS, LOGIN_LOCK_MINUTES } from '../utils/constants.js';
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendAccountApprovedEmail,
} from '../utils/email.js';
import { isEmailConfigured } from '../config/email.js';
import logger from '../utils/logger.js';

const ms = {
  hour: 60 * 60 * 1000,
  day: 24 * 60 * 60 * 1000,
};

/** Issue a fresh access token for a user. */
function issueAccessToken(user) {
  return signAccessToken({ sub: user._id.toString(), role: user.role });
}

/** Persist a new refresh token row and return the raw token + cookie value. */
async function issueRefreshToken(user, req) {
  const rawToken = signRefreshToken({ sub: user._id.toString(), jti: crypto.randomUUID() });
  const family = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 7 * ms.day);

  await RefreshToken.create({
    userId: user._id,
    tokenHash: hashToken(rawToken),
    family,
    expiresAt,
    userAgent: req.headers['user-agent']?.slice(0, 200),
    ip: req.ip,
  });

  return { rawToken, family };
}

/** Standard auth response: access token in body, refresh cookie set. */
function authPayload(user, rawRefreshToken) {
  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      studentId: user.studentId,
      role: user.role,
      status: user.status,
      avatar: user.avatar,
    },
    accessToken: issueAccessToken(user),
    refreshToken: rawRefreshToken,
    expiresIn: 15 * 60, // seconds
  };
}

// ---------------------------------------------------------------------------

export async function register(input) {
  const existingEmail = await User.findOne({ email: input.email });
  if (existingEmail) throw ApiError.conflict('An account with this email already exists');

  const existingStudent = await User.findOne({ studentId: input.studentId });
  if (existingStudent) throw ApiError.conflict('An account with this student ID already exists');

  const rawToken = generateOpaqueToken();
  const emailConfigured = isEmailConfigured();

  // If no email transport is configured (common on free-tier deploys), skip
  // email verification and go straight to pending_approval, so the account
  // shows up in the admin "pending approvals" list immediately.
  const status = emailConfigured ? USER_STATUS.PENDING_VERIFICATION : USER_STATUS.PENDING_APPROVAL;

  const user = await User.create({
    name: input.name,
    email: input.email,
    studentId: input.studentId,
    batch: input.batch,
    session: input.session,
    phone: input.phone,
    password: input.password,
    status,
    emailVerifiedAt: emailConfigured ? null : new Date(),
    emailVerifyToken: emailConfigured ? hashOpaqueToken(rawToken) : undefined,
    emailVerifyExpires: emailConfigured ? new Date(Date.now() + 24 * ms.hour) : undefined,
  });

  if (emailConfigured) {
    try {
      await sendVerificationEmail(user.email, user.name, rawToken);
    } catch (e) {
      logger.warn('Verification email failed to send', { email: user.email });
    }
  }

  const result = {
    userId: user._id,
    message: emailConfigured
      ? 'Registration successful. Please verify your email.'
      : 'Registration successful. Your account is awaiting admin approval.',
  };
  // In development (no SMTP), surface the link so the flow can be tested.
  if (!emailConfigured && !env.isProd) {
    result.verificationUrl = `${env.clientUrl}/verify-email?token=${rawToken}`;
  }
  return result;
}

export async function verifyEmail(rawToken) {
  const hash = hashOpaqueToken(rawToken);
  const user = await User.findOne({ emailVerifyToken: hash }).select('+password +emailVerifyExpires');
  if (!user) throw ApiError.badRequest('Invalid or expired verification token');
  if (user.emailVerifyExpires && user.emailVerifyExpires < new Date()) {
    throw ApiError.badRequest('Verification token has expired');
  }

  user.emailVerifiedAt = new Date();
  user.emailVerifyToken = undefined;
  user.emailVerifyExpires = undefined;
  // Move to "pending approval" — an admin must approve before login works.
  user.status = USER_STATUS.PENDING_APPROVAL;
  await user.save();

  return { message: 'Email verified. Your account is now awaiting admin approval.' };
}

export async function login(input, req) {
  const user = await User.findOne({ email: input.email, deletedAt: null }).select('+password');
  if (!user) throw ApiError.unauthorized('Invalid email or password');

  // Lockout check.
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    const mins = Math.ceil((user.lockedUntil - new Date()) / 60000);
    throw ApiError.tooMany(`Account locked. Try again in ${mins} minute(s).`);
  }

  const ok = await user.comparePassword(input.password);
  if (!ok) {
    user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
    if (user.failedLoginAttempts >= MAX_LOGIN_ATTEMPTS) {
      user.lockedUntil = new Date(Date.now() + LOGIN_LOCK_MINUTES * 60000);
      user.failedLoginAttempts = 0;
      await user.save();
      throw ApiError.tooMany(`Too many failed attempts. Account locked for ${LOGIN_LOCK_MINUTES} minutes.`);
    }
    await user.save();
    throw ApiError.unauthorized('Invalid email or password');
  }

  // Early-gate: account must be verified & approved to log in.
  if (user.status === USER_STATUS.PENDING_VERIFICATION) {
    throw ApiError.forbidden('Please verify your email before logging in');
  }
  if (user.status === USER_STATUS.PENDING_APPROVAL) {
    throw ApiError.forbidden('Your account is awaiting approval by an administrator');
  }
  if (user.status === USER_STATUS.SUSPENDED) {
    throw ApiError.forbidden('Your account has been suspended');
  }

  // Success: reset lockout counters.
  user.failedLoginAttempts = 0;
  user.lockedUntil = null;
  user.lastLoginAt = new Date();
  await user.save();

  const { rawToken } = await issueRefreshToken(user, req);
  return authPayload(user, rawToken);
}

/**
 * Refresh token rotation. Consumes the existing refresh token, revokes it and
 * issues a new pair. Detects reuse of an already-rotated token and revokes the
 * whole family (stolen-token protection).
 */
export async function refreshTokens(refreshToken, req) {
  if (!refreshToken) throw ApiError.unauthorized('Refresh token missing');

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (e) {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  const tokenHash = hashToken(refreshToken);
  const stored = await RefreshToken.findOne({ tokenHash });

  if (!stored) throw ApiError.unauthorized('Refresh token not recognised');
  if (stored.expiresAt < new Date()) throw ApiError.unauthorized('Refresh token expired');

  if (stored.revokedAt) {
    // Reuse detected - revoke all tokens in this family.
    await RefreshToken.updateMany({ family: stored.family, revokedAt: null }, { revokedAt: new Date() });
    throw ApiError.unauthorized('Refresh token reuse detected. Please log in again.');
  }

  const user = await User.findById(stored.userId);
  if (!user || user.deletedAt || user.status === USER_STATUS.SUSPENDED) {
    throw ApiError.unauthorized('Account unavailable');
  }

  // Rotate: revoke the current token, issue a new one in the same family.
  const { rawToken, family } = await issueRefreshToken(user, req);
  await RefreshToken.updateOne({ _id: stored._id }, { revokedAt: new Date(), replacedBy: family });

  return authPayload(user, rawToken);
}

export async function logout(refreshToken, req) {
  if (refreshToken) {
    const tokenHash = hashToken(refreshToken);
    await RefreshToken.updateOne({ tokenHash }, { revokedAt: new Date() });
  }
  return { message: 'Logged out successfully' };
}

export async function forgotPassword(email) {
  const user = await User.findOne({ email, deletedAt: null });
  // Always return success to avoid account enumeration.
  if (!user) return { message: 'If that email exists, a reset link has been sent.' };

  const rawToken = generateOpaqueToken();
  user.passwordResetToken = hashOpaqueToken(rawToken);
  user.passwordResetExpires = new Date(Date.now() + ms.hour);
  await user.save();

  try {
    await sendPasswordResetEmail(user.email, user.name, rawToken);
  } catch (e) {
    logger.warn('Password reset email failed to send', { email: user.email });
  }
  return { message: 'If that email exists, a reset link has been sent.' };
}

export async function resetPassword(rawToken, newPassword) {
  const hash = hashOpaqueToken(rawToken);
  const user = await User.findOne({ passwordResetToken: hash }).select('+password +passwordResetExpires');
  if (!user) throw ApiError.badRequest('Invalid or expired reset token');
  if (user.passwordResetExpires && user.passwordResetExpires < new Date()) {
    throw ApiError.badRequest('Reset token has expired');
  }

  user.password = newPassword;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  user.failedLoginAttempts = 0;
  user.lockedUntil = null;
  await user.save();

  // Revoke all refresh tokens so old sessions cannot continue.
  await RefreshToken.updateMany({ userId: user._id, revokedAt: null }, { revokedAt: new Date() });

  return { message: 'Password reset successful. You can now log in.' };
}

export async function changePassword(user, currentPassword, newPassword) {
  const fresh = await User.findById(user._id).select('+password');
  const ok = await fresh.comparePassword(currentPassword);
  if (!ok) throw ApiError.badRequest('Current password is incorrect');

  fresh.password = newPassword;
  await fresh.save();

  // Revoke all other sessions (keep current session by re-issuing later).
  await RefreshToken.updateMany({ userId: user._id, revokedAt: null }, { revokedAt: new Date() });

  return { message: 'Password changed successfully' };
}

// Re-export helpers for controllers / tests.
export { COOKIE_REFRESH, refreshCookieOptions };

export default {
  register,
  verifyEmail,
  login,
  refreshTokens,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
};
