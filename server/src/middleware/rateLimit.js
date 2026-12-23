import rateLimit from 'express-rate-limit';
import env from '../config/env.js';

/**
 * Rate limiters. The general limiter applies to the API as a whole; the login
 * limiter is stricter (5/min) to prevent credential brute force.
 */
export const generalLimiter = rateLimit({
  windowMs: env.rateLimit.windowMs,
  max: env.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.isTest,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error: { code: 'RATE_LIMITED', message: 'Too many requests, please slow down' },
    });
  },
});

export const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: env.rateLimit.loginMax,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.isTest,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error: { code: 'RATE_LIMITED', message: 'Too many attempts, try again in a minute' },
    });
  },
});

export default { generalLimiter, authLimiter };
