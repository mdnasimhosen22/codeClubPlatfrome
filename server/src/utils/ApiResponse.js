/**
 * Builds the standard success response body.
 * shape: { success: true, data, meta }
 */
export default class ApiResponse {
  constructor(data, meta = undefined, status = 200) {
    this.status = status;
    this.body = {
      success: true,
      data,
    };
    if (meta !== undefined) {
      this.body.meta = meta;
    }
  }

  send(res) {
    return res.status(this.status).json(this.body);
  }

  static ok(res, data, meta) {
    return new ApiResponse(data, meta, 200).send(res);
  }
  static created(res, data) {
    return new ApiResponse(data, undefined, 201).send(res);
  }
}

/**
 * Helper to build pagination meta from a Mongoose query result + page/limit.
 */
export function paginationMeta({ total, page, limit }) {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 0,
  };
}
