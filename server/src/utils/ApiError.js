/**
 * Standard API error with an HTTP status and an optional machine-readable code
 * plus per-field validation errors. Thrown anywhere; the central error handler
 * converts it into the standard error response shape.
 */
export default class ApiError extends Error {
  /**
   * @param {number} status HTTP status code
   * @param {string} message Human-readable message
   * @param {object} [options]
   * @param {string} [options.code] Stable error code (e.g. 'VALIDATION_ERROR')
   * @param {object} [options.fields] Per-field errors
   */
  constructor(status, message, options = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = options.code || 'ERROR';
    this.fields = options.fields || undefined;
    this.isOperational = true;
    Error.captureStackTrace?.(this, this.constructor);
  }

  static badRequest(message, options) {
    return new ApiError(400, message, options);
  }
  static unauthorized(message = 'Authentication required') {
    return new ApiError(401, message, { code: 'UNAUTHORIZED' });
  }
  static forbidden(message = 'You do not have permission to perform this action') {
    return new ApiError(403, message, { code: 'FORBIDDEN' });
  }
  static notFound(message = 'Resource not found') {
    return new ApiError(404, message, { code: 'NOT_FOUND' });
  }
  static conflict(message) {
    return new ApiError(409, message, { code: 'CONFLICT' });
  }
  static tooMany(message = 'Too many requests') {
    return new ApiError(429, message, { code: 'RATE_LIMITED' });
  }
}
