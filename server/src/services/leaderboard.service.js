import { User } from '../models/User.js';
import { PointLog } from '../models/PointLog.js';
import { WingMembership } from '../models/WingMembership.js';

/**
 * Leaderboard service. Results are cached for 5 minutes. Tie-break: more hard
 * solves, then earlier achievement (createdAt ascending).
 */
const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000;

function cacheGet(key) {
  const entry = cache.get(key);
  if (entry && entry.expiresAt > Date.now()) return entry.data;
  return undefined;
}

function cacheSet(key, data) {
  cache.set(key, { data, expiresAt: Date.now() + CACHE_TTL });
}

const LEADERBOARD_PROJECTION = { name: 1, avatar: 1, batch: 1, role: 1, totalPoints: 1, solveStats: 1, currentStreak: 1 };

export async function getLeaderboard({ scope = 'overall', wingId, limit = 50 } = {}) {
  const key = `lb:${scope}:${wingId || 'all'}`;
  const cached = cacheGet(key);
  if (cached) return cached;

  let rows;
  if (scope === 'wing' && wingId) {
    const memberIds = await WingMembership.find({ wing: wingId, status: 'approved' }).distinct('user');
    rows = await User.find({ _id: { $in: memberIds }, deletedAt: null })
      .select(LEADERBOARD_PROJECTION)
      .sort({ totalPoints: -1, 'solveStats.hard': -1, createdAt: 1 })
      .limit(limit);
  } else if (scope === 'monthly') {
    const start = new Date();
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    const nextMonth = new Date(start);
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    const agg = await PointLog.aggregate([
      { $match: { createdAt: { $gte: start, $lt: nextMonth } } },
      { $group: { _id: '$user', points: { $sum: '$points' } } },
      { $sort: { points: -1 } },
      { $limit: limit },
    ]);
    const userIds = agg.map((a) => a._id);
    const users = await User.find({ _id: { $in: userIds } }).select(LEADERBOARD_PROJECTION);
    const userMap = new Map(users.map((u) => [String(u._id), u]));
    rows = agg
      .map((a) => {
        const u = userMap.get(String(a._id));
        return u ? { ...u.toObject(), monthlyPoints: a.points } : null;
      })
      .filter(Boolean);
  } else {
    rows = await User.find({ deletedAt: null, role: { $ne: 'superadmin' } })
      .select(LEADERBOARD_PROJECTION)
      .sort({ totalPoints: -1, 'solveStats.hard': -1, createdAt: 1 })
      .limit(limit);
  }

  const data = rows.map((u, i) => ({
    rank: i + 1,
    id: u._id,
    name: u.name,
    avatar: u.avatar,
    batch: u.batch,
    role: u.role,
    totalPoints: u.totalPoints || 0,
    monthlyPoints: u.monthlyPoints,
    solveStats: u.solveStats || { easy: 0, medium: 0, hard: 0 },
  }));

  cacheSet(key, data);
  return data;
}

export function invalidateLeaderboardCache() {
  cache.clear();
}

export default { getLeaderboard, invalidateLeaderboardCache };
