/**
 * Tiny structured logger. In production you can swap this for pino/winston.
 * Sensitive fields (password, token, secret) are redacted.
 */
import env from '../config/env.js';

const SENSITIVE_KEYS = ['password', 'token', 'secret', 'authorization', 'cookie'];

function redact(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (SENSITIVE_KEYS.some((s) => k.toLowerCase().includes(s))) {
      out[k] = '[REDACTED]';
    } else {
      out[k] = v;
    }
  }
  return out;
}

const levels = { error: 0, warn: 1, info: 2, debug: 3 };
const threshold = levels[env.logLevel] ?? levels.info;

function log(level, message, meta) {
  if (levels[level] > threshold) return;
  const entry = {
    time: new Date().toISOString(),
    level,
    message,
    ...(meta ? redact(meta) : {}),
  };
  const line = JSON.stringify(entry);
  if (level === 'error') console.error(line);
  else console.log(line);
}

export default {
  error: (msg, meta) => log('error', msg, meta),
  warn: (msg, meta) => log('warn', msg, meta),
  info: (msg, meta) => log('info', msg, meta),
  debug: (msg, meta) => log('debug', msg, meta),
};
