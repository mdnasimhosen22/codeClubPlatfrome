import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import { globalSearch } from '../services/search.service.js';

export const search = asyncHandler(async (req, res) => {
  const results = await globalSearch(req.query.q, { limit: parseInt(req.query.limit || '20', 10) });
  ApiResponse.ok(res, results);
});

export default { search };
