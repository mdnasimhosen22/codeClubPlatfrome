import cron from 'node-cron';
import logger from '../utils/logger.js';

/**
 * Background jobs (node-cron). Phase 1 registers the housekeeping jobs; later
 * phases add event/contest reminders, daily problem selection and leaderboard
 * cache refresh. Each job is guarded so failures never crash the process.
 */

function safe(name, fn) {
  return async () => {
    try {
      await fn();
    } catch (e) {
      logger.error(`Cron job "${name}" failed`, { message: e.message });
    }
  };
}

export function startJobs() {
  // Daily cleanup of expired refresh tokens, verification/reset tokens and
  // expired notices (notices added in a later phase).
  cron.schedule(
    '0 3 * * *',
    safe('cleanup-expired', async () => {
      const { RefreshToken } = await import('../models/RefreshToken.js');
      const { User } = await import('../models/User.js');
      const now = new Date();

      await RefreshToken.deleteMany({ expiresAt: { $lt: now } });
      await User.updateMany(
        { emailVerifyExpires: { $lt: now } },
        { $unset: { emailVerifyToken: '', emailVerifyExpires: '' } },
      );
      await User.updateMany(
        { passwordResetExpires: { $lt: now } },
        { $unset: { passwordResetToken: '', passwordResetExpires: '' } },
      );

      logger.info('Cleanup job: expired tokens removed');
    }),
  );

  logger.info('Cron jobs started');
}

export default { startJobs };
