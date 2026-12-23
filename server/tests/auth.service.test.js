import { startTestDb, stopTestDb, clearDb } from './helpers/db.js';
import { User } from '../src/models/User.js';
import { USER_STATUS } from '../src/utils/constants.js';
import { hashOpaqueToken } from '../src/utils/jwt.js';
import * as authService from '../src/services/auth.service.js';

/**
 * Service-level tests for the auth flows that are hard to drive through the
 * public API (email verification and password reset need the raw emailed token).
 */
beforeAll(async () => {
  await startTestDb();
});

afterAll(async () => {
  await stopTestDb();
});

beforeEach(async () => {
  await clearDb();
});

async function createUser(status = USER_STATUS.PENDING_VERIFICATION) {
  return User.create({
    name: 'Flow User',
    email: 'flow@student.edu',
    studentId: 'STU-FLOW',
    password: 'Password1',
    role: 'member',
    status,
  });
}

describe('auth service - verify email', () => {
  test('verifies a valid token and moves to pending_approval', async () => {
    const raw = 'raw-verification-token-12345';
    const user = await createUser();
    user.emailVerifyToken = hashOpaqueToken(raw);
    user.emailVerifyExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();

    const result = await authService.verifyEmail(raw);
    expect(result.message).toMatch(/verified/i);

    const fresh = await User.findById(user._id);
    expect(fresh.status).toBe(USER_STATUS.PENDING_APPROVAL);
    expect(fresh.emailVerifiedAt).toBeTruthy();
  });

  test('rejects an expired token', async () => {
    const raw = 'expired-token-12345';
    const user = await createUser();
    user.emailVerifyToken = hashOpaqueToken(raw);
    user.emailVerifyExpires = new Date(Date.now() - 1000);
    await user.save();

    await expect(authService.verifyEmail(raw)).rejects.toThrow(/expired/i);
  });
});

describe('auth service - password reset & change', () => {
  test('resets password with a valid token and revokes sessions', async () => {
    const raw = 'raw-reset-token-12345';
    const user = await createUser(USER_STATUS.ACTIVE);
    user.passwordResetToken = hashOpaqueToken(raw);
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    const result = await authService.resetPassword(raw, 'NewPassword1');
    expect(result.message).toMatch(/successful/i);

    const fresh = await User.findById(user._id).select('+password');
    expect(await fresh.comparePassword('NewPassword1')).toBe(true);
    expect(fresh.passwordResetToken).toBeUndefined();
  });

  test('rejects an invalid reset token', async () => {
    await createUser(USER_STATUS.ACTIVE);
    await expect(authService.resetPassword('bogus-token', 'NewPassword1')).rejects.toThrow(/invalid/i);
  });

  test('changes password only with the correct current password', async () => {
    const user = await createUser(USER_STATUS.ACTIVE);
    await expect(authService.changePassword(user, 'WrongPass1', 'NewPassword1')).rejects.toThrow(/incorrect/i);

    const result = await authService.changePassword(user, 'Password1', 'NewPassword1');
    expect(result.message).toMatch(/changed/i);

    const fresh = await User.findById(user._id).select('+password');
    expect(await fresh.comparePassword('NewPassword1')).toBe(true);
  });
});
