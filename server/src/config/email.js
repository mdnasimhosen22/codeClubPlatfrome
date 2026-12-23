import nodemailer from 'nodemailer';
import env from './env.js';
import logger from '../utils/logger.js';

/**
 * Nodemailer transport. Supports 'smtp', 'brevo' and 'resend' providers.
 * Brevo and Resend are SMTP-compatible, so we just map their SMTP endpoints.
 */
const SMTP_ENDPOINTS = {
  smtp: { host: env.email.smtpHost, port: env.email.smtpPort },
  brevo: { host: 'smtp-relay.brevo.com', port: 587 },
  resend: { host: 'smtp.resend.com', port: 465 },
};

function buildTransport() {
  const provider = env.email.provider;
  const endpoint = SMTP_ENDPOINTS[provider] || SMTP_ENDPOINTS.smtp;

  if (!env.email.smtpUser || !env.email.smtpPass) {
    // Fallback: in development, log instead of actually sending.
    logger.warn('Email credentials missing - emails will be logged, not sent.');
    return null;
  }

  return nodemailer.createTransport({
    host: endpoint.host,
    port: endpoint.port,
    secure: endpoint.port === 465,
    auth: { user: env.email.smtpUser, pass: env.email.smtpPass },
  });
}

const transport = buildTransport();

/** Whether a real email transport is configured (SMTP/Brevo/Resend). */
export function isEmailConfigured() {
  return !!transport;
}

/**
 * Send an email. If no transport is configured (dev), log the email instead.
 * @param {{to: string, subject: string, html?: string, text?: string}} opts
 */
export async function sendEmail({ to, subject, html, text }) {
  const mail = { from: env.email.from, to, subject, html, text };

  if (!transport) {
    // In dev, surface the email body so verification/reset links are visible.
    const links = (html || '').match(/href="([^"]+)"/g)?.map((s) => s.slice(6, -1)) || [];
    logger.info(`[DEV EMAIL] to=${to} subject="${subject}"${links.length ? ` links=${links.join(' ')}` : ''}`);
    return { accepted: [to], preview: mail };
  }

  return transport.sendMail(mail);
}

export default { sendEmail, isEmailConfigured };
