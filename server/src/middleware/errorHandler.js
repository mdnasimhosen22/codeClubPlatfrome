import ApiError from '../utils/ApiError.js';
import logger from '../utils/logger.js';

/**
 * Central error handler - converts every thrown error into the standard error
 * response: { success: false, error: { code, message, fields } }.
 */
// eslint-disable-next-line no-unused-vars
export function notFoundHandler(req, res, next) {
  throw ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`);
}

// eslint-disable-next-line no-unused-vars
export default function errorHandler(err, req, res, next) {
  let error = err;

  // Known operational errors keep their status/code.
  if (!(err instanceof ApiError)) {
    // Mongoose validation
    if (err.name === 'ValidationError') {
      const fields = {};
      for (const [k, v] of Object.entries(err.errors)) {
        fields[k] = v.message;
      }
      error = new ApiError(400, 'Validation failed', { code: 'VALIDATION_ERROR', fields });
    } else if (err.code === 11000) {
      // Duplicate key
      const key = Object.keys(err.keyValue || {})[0] || 'field';
      error = new ApiError(409, `Duplicate value for ${key}`, { code: 'DUPLICATE_KEY' });
    } else if (err.name === 'CastError') {
      error = new ApiError(400, `Invalid ${err.path}: ${err.value}`, { code: 'INVALID_ID' });
    } else if (err.type === 'entity.too.large') {
      error = new ApiError(413, 'Request body too large', { code: 'PAYLOAD_TOO_LARGE' });
    } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      error = new ApiError(401, 'Invalid or expired token', { code: 'INVALID_TOKEN' });
    } else {
      // Unknown error - log full details, return generic message.
      logger.error('Unhandled error', { message: err.message, stack: err.stack });
      error = new ApiError(500, 'Internal server error', { code: 'INTERNAL_ERROR' });
    }
  }

  if (error.status >= 500) {
    logger.error('Error response', {
      status: error.status,
      code: error.code,
      message: error.message,
      path: req.originalUrl,
    });
  }

  return res.status(error.status).json({
    success: false,
    error: {
      code: error.code,
      message: error.message,
      ...(error.fields ? { fields: error.fields } : {}),
    },
  });
}
