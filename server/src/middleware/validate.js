import ApiError from '../utils/ApiError.js';

/**
 * Zod validation middleware factory.
 *   validate({ body: schema, params: schema, query: schema })
 * Replaces req.body/params/query with the parsed & typed result.
 */
export default function validate(schemas) {
  return (req, res, next) => {
    try {
      if (schemas.params) req.params = schemas.params.parse(req.params);
      if (schemas.query) req.query = schemas.query.parse(req.query);
      if (schemas.body) req.body = schemas.body.parse(req.body);
      next();
    } catch (e) {
      if (e?.name === 'ZodError') {
        const fields = {};
        for (const issue of e.issues) {
          const key = issue.path.join('.') || 'body';
          fields[key] = issue.message;
        }
        return next(
          new ApiError(400, 'Validation failed', { code: 'VALIDATION_ERROR', fields }),
        );
      }
      next(e);
    }
  };
}
