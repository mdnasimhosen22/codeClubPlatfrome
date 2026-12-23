import { PointLog } from '../models/PointLog.js';
import { User } from '../models/User.js';
import { getPointRules } from './setting.service.js';

/**
 * Award (or deduct) points. Every change writes a PointLog row and atomically
 * updates the User.totalPoints cache. `points` may be negative for reversals.
 */
export async function awardPoints({ userId, points, reason, refType, refId }) {
  await PointLog.create({ user: userId, points, reason, refType, refId });
  await User.updateOne({ _id: userId }, { $inc: { totalPoints: points } });
  return points;
}

/** Reverse a previous award (writes a negative entry). */
export async function reversePoints({ userId, points, reason, refType, refId }) {
  return awardPoints({ userId, points: -points, reason, refType, refId });
}

/** Points for solving a problem, based on difficulty (or per-problem override). */
export async function problemPoints(problem) {
  if (problem.points != null) return problem.points;
  const rules = await getPointRules();
  const map = { easy: rules.solveEasy, medium: rules.solveMedium, hard: rules.solveHard };
  return map[problem.difficulty] ?? rules.solveEasy;
}

export async function listPointLogs(userId, { page = 1, limit = 20 } = {}) {
  const filter = { user: userId };
  const [total, logs] = await Promise.all([
    PointLog.countDocuments(filter),
    PointLog.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
  ]);
  return { logs, total };
}

export default { awardPoints, reversePoints, problemPoints, listPointLogs };
