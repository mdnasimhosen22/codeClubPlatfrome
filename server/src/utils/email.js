import { sendEmail } from '../config/email.js';
import env from '../config/env.js';

/**
 * Build and send the various transactional emails. Returns the nodemailer result
 * (or a preview object in dev). Never throws in production-critical flows - the
 * caller decides whether a failed email is fatal.
 */

export async function sendVerificationEmail(to, name, token) {
  const link = `${env.clientUrl}/verify-email?token=${token}`;
  return sendEmail({
    to,
    subject: 'Verify your CodeClub email',
    html: `
      <h2>Welcome to CodeClub, ${name}!</h2>
      <p>Please verify your email address by clicking the link below.</p>
      <p><a href="${link}">Verify my email</a></p>
      <p>This link expires in 24 hours.</p>`,
  });
}

export async function sendPasswordResetEmail(to, name, token) {
  const link = `${env.clientUrl}/reset-password?token=${token}`;
  return sendEmail({
    to,
    subject: 'Reset your CodeClub password',
    html: `
      <h2>Hi ${name},</h2>
      <p>We received a request to reset your password.</p>
      <p><a href="${link}">Reset password</a></p>
      <p>This link expires in 1 hour. If you did not request this, ignore this email.</p>`,
  });
}

export async function sendAccountApprovedEmail(to, name) {
  return sendEmail({
    to,
    subject: 'Your CodeClub account is approved',
    html: `<p>Hi ${name}, your CodeClub account has been approved. You can now log in.</p>`,
  });
}

export default {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendAccountApprovedEmail,
};
