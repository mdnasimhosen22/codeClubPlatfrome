/**
 * Wraps an async route/controller handler and forwards rejections to the
 * central error handler, removing the need for try/catch in every controller.
 */
export default function asyncHandler(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
