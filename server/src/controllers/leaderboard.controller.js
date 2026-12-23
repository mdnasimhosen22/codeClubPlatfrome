import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import { getLeaderboard } from '../services/leaderboard.service.js';

export const leaderboard = asyncHandler(async (req, res) => {
  const { scope, wingId, limit } = req.query;
  const rows = await getLeaderboard({ scope, wingId, limit: parseInt(limit || '50', 10) });
  ApiResponse.ok(res, rows);
});

export default { leaderboard };
