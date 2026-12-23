import ApiError from '../utils/ApiError.js';
import { Problem } from '../models/Problem.js';
import { Solve } from '../models/Solve.js';
import { Bookmark } from '../models/Bookmark.js';
import { Comment } from '../models/Comment.js';
import { User } from '../models/User.js';
import { DailyProblem } from '../models/DailyProblem.js';
import { awardPoints, reversePoints, problemPoints } from './points.service.js';

function slugify(str) {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function listProblems({
  page = 1,
  limit = 20,
  q,
  difficulty,
  platform,
  tags,
  wing,
  status, // 'solved' | 'unsolved' | 'all'
  userId,
} = {}) {
  const filter = { deletedAt: null };
  if (q) filter.$text = { $search: q };
  if (difficulty) filter.difficulty = difficulty;
  if (platform) filter.platform = platform;
  if (tags) filter.tags = { $in: tags.split(',') };
  if (wing) filter.wing = wing;

  const [total, problems] = await Promise.all([
    Problem.countDocuments(filter),
    Problem.find(filter)
      .populate('wing', 'name slug')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
  ]);

  // Attach solved/bookmark state for the requesting user.
  let solvedMap = new Map();
  let bookMap = new Map();
  if (userId) {
    const ids = problems.map((p) => p._id);
    const [solves, books] = await Promise.all([
      Solve.find({ user: userId, problem: { $in: ids } }),
      Bookmark.find({ user: userId, problem: { $in: ids } }),
    ]);
    solvedMap = new Map(solves.map((s) => [String(s.problem), true]));
    bookMap = new Map(books.map((b) => [String(b.problem), true]));
  }

  let data = problems.map((p) => ({
    ...p.toObject(),
    solved: !!solvedMap.get(String(p._id)),
    bookmarked: !!bookMap.get(String(p._id)),
  }));

  if (status === 'solved') data = data.filter((p) => p.solved);
  if (status === 'unsolved') data = data.filter((p) => !p.solved);

  return { problems: data, total };
}

export async function getProblem(id, userId) {
  const problem = await Problem.findOne({ _id: id, deletedAt: null }).populate('wing', 'name slug');
  if (!problem) throw ApiError.notFound('Problem not found');

  let solved = false;
  let bookmarked = false;
  if (userId) {
    const [s, b] = await Promise.all([
      Solve.findOne({ user: userId, problem: id }),
      Bookmark.findOne({ user: userId, problem: id }),
    ]);
    solved = !!s;
    bookmarked = !!b;
  }

  return { ...problem.toObject(), solved, bookmarked };
}

export async function createProblem(input, actor) {
  const problem = await Problem.create({ ...input, createdBy: actor._id });
  return problem;
}

export async function updateProblem(id, patch) {
  const problem = await Problem.findById(id);
  if (!problem || problem.deletedAt) throw ApiError.notFound('Problem not found');
  const allowed = ['title', 'externalUrl', 'platform', 'tags', 'difficulty', 'rating', 'wing', 'points'];
  for (const key of allowed) {
    if (patch[key] !== undefined) problem[key] = patch[key];
  }
  await problem.save();
  return problem;
}

export async function softDeleteProblem(id) {
  const problem = await Problem.findById(id);
  if (!problem || problem.deletedAt) throw ApiError.notFound('Problem not found');
  problem.deletedAt = new Date();
  await problem.save();
  return { message: 'Problem deleted' };
}

/** Mark a problem as solved: create Solve, award points, update stats. */
export async function markSolved(problemId, user) {
  const problem = await Problem.findById(problemId);
  if (!problem || problem.deletedAt) throw ApiError.notFound('Problem not found');

  const existing = await Solve.findOne({ user: user._id, problem: problemId });
  if (existing) throw ApiError.conflict('Problem already marked as solved');

  await Solve.create({ user: user._id, problem: problemId });

  const pts = await problemPoints(problem);
  await awardPoints({
    userId: user._id,
    points: pts,
    reason: 'problem_solve',
    refType: 'problem',
    refId: problemId,
  });

  const diffKey = problem.difficulty || 'easy';
  await User.updateOne(
    { _id: user._id },
    { $inc: { [`solveStats.${diffKey}`]: 1 } },
  );

  return { solved: true, pointsAwarded: pts };
}

/** Unmark a solve: remove Solve, reverse points, update stats. */
export async function unmarkSolved(problemId, user) {
  const problem = await Problem.findById(problemId);
  if (!problem) throw ApiError.notFound('Problem not found');

  const solve = await Solve.findOne({ user: user._id, problem: problemId });
  if (!solve) throw ApiError.badRequest('Problem is not marked as solved');

  await solve.deleteOne();

  const pts = await problemPoints(problem);
  await reversePoints({
    userId: user._id,
    points: pts,
    reason: 'problem_unmark',
    refType: 'problem',
    refId: problemId,
  });

  const diffKey = problem.difficulty || 'easy';
  await User.updateOne(
    { _id: user._id },
    { $inc: { [`solveStats.${diffKey}`]: -1 } },
  );

  return { solved: false, pointsReversed: pts };
}

export async function toggleBookmark(problemId, user) {
  const problem = await Problem.findById(problemId);
  if (!problem || problem.deletedAt) throw ApiError.notFound('Problem not found');

  const existing = await Bookmark.findOne({ user: user._id, problem: problemId });
  if (existing) {
    await existing.deleteOne();
    return { bookmarked: false };
  }
  await Bookmark.create({ user: user._id, problem: problemId });
  return { bookmarked: true };
}

export async function listBookmarks(userId, { page = 1, limit = 20 } = {}) {
  const filter = { user: userId };
  const [total, bookmarks] = await Promise.all([
    Bookmark.countDocuments(filter),
    Bookmark.find(filter)
      .populate('problem')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
  ]);
  return { bookmarks: bookmarks.map((b) => b.problem).filter(Boolean), total };
}

/** Progress dashboard: totals, topic-wise, difficulty pie, weekly activity, streak. */
export async function getProgress(userId) {
  const [totalSolved, byDifficulty, solves] = await Promise.all([
    Solve.countDocuments({ user: userId }),
    Solve.aggregate([
      { $match: { user: userId } },
      { $lookup: { from: 'problems', localField: 'problem', foreignField: '_id', as: 'p' } },
      { $unwind: '$p' },
      { $group: { _id: '$p.difficulty', count: { $sum: 1 } } },
    ]),
    Solve.find({ user: userId }).sort({ solvedAt: 1 }),
  ]);

  const difficultyCounts = { easy: 0, medium: 0, hard: 0 };
  const topicCounts = {};
  const solvedIds = solves.map((s) => s.problem);
  if (solvedIds.length) {
    const problems = await Problem.find({ _id: { $in: solvedIds } });
    for (const p of problems) {
      difficultyCounts[p.difficulty] = (difficultyCounts[p.difficulty] || 0) + 1;
      for (const t of p.tags || []) topicCounts[t] = (topicCounts[t] || 0) + 1;
    }
  }

  // Weekly activity (last 7 days)
  const weekly = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (6 - i));
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    const count = solves.filter((s) => s.solvedAt >= d && s.solvedAt < next).length;
    return { date: d.toISOString().slice(0, 10), count };
  });

  // Streak: consecutive days (ending today or yesterday) with ≥1 solve.
  const daySet = new Set(solves.map((s) => new Date(s.solvedAt).toISOString().slice(0, 10)));
  let streak = 0;
  const cursor = new Date();
  if (!daySet.has(cursor.toISOString().slice(0, 10))) cursor.setDate(cursor.getDate() - 1);
  while (daySet.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return {
    totalSolved,
    byDifficulty: difficultyCounts,
    topics: Object.entries(topicCounts).map(([topic, count]) => ({ topic, count })).sort((a, b) => b.count - a.count),
    weekly,
    streak,
  };
}

export async function listComments(problemId) {
  return Comment.find({ problem: problemId })
    .populate('user', 'name avatar')
    .sort({ createdAt: 1 });
}

export async function addComment(problemId, user, { body, parent, isEditorial }) {
  const problem = await Problem.findById(problemId);
  if (!problem || problem.deletedAt) throw ApiError.notFound('Problem not found');
  return Comment.create({ problem: problemId, user: user._id, body, parent: parent || null, isEditorial: !!isEditorial });
}

export async function getDailyProblem() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  let daily = await DailyProblem.findOne({ date: { $gte: today, $lt: tomorrow }, type: 'daily' }).populate('problem');
  if (!daily) {
    // Fallback: latest seeded daily, else a random problem.
    daily = await DailyProblem.findOne({ type: 'daily' }).sort({ date: -1 }).populate('problem');
  }
  if (!daily) {
    const problem = await Problem.findOne({ deletedAt: null }).sort({ createdAt: -1 });
    return { problem, picked: false };
  }
  return { problem: daily.problem, picked: true };
}

export default {
  listProblems,
  getProblem,
  createProblem,
  updateProblem,
  softDeleteProblem,
  markSolved,
  unmarkSolved,
  toggleBookmark,
  listBookmarks,
  getProgress,
  listComments,
  addComment,
  getDailyProblem,
};
