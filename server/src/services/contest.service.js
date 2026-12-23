import ApiError from '../utils/ApiError.js';
import { Contest } from '../models/Contest.js';
import { ContestRegistration } from '../models/ContestRegistration.js';
import { ContestResult } from '../models/ContestResult.js';
import { User } from '../models/User.js';
import { awardPoints, reversePoints } from './points.service.js';

function slugify(str) {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function computeStatus(contest) {
  const now = Date.now();
  if (new Date(contest.start) > now) return 'upcoming';
  if (new Date(contest.end) < now) return 'ended';
  return 'running';
}

export async function listContests({ page = 1, limit = 20, wing, status } = {}) {
  const filter = { deletedAt: null };
  if (wing) filter.wing = wing;
  if (status) filter.status = status;

  const [total, contests] = await Promise.all([
    Contest.countDocuments(filter),
    Contest.find(filter).populate('wing', 'name slug').sort({ start: 1 }).skip((page - 1) * limit).limit(limit),
  ]);

  // Refresh live status.
  const data = contests.map((c) => ({ ...c.toObject(), status: computeStatus(c) }));

  return { contests: data, total };
}

export async function getContest(slug, userId) {
  const contest = await Contest.findOne({ slug, deletedAt: null }).populate('wing', 'name slug');
  if (!contest) throw ApiError.notFound('Contest not found');

  const [registeredCount, isRegistered, results] = await Promise.all([
    ContestRegistration.countDocuments({ contest: contest._id }),
    userId ? ContestRegistration.exists({ contest: contest._id, user: userId }) : false,
    ContestResult.find({ contest: contest._id })
      .populate('user', 'name studentId')
      .sort({ rank: 1, score: -1 }),
  ]);

  return { ...contest.toObject(), status: computeStatus(contest), registeredCount, isRegistered: !!isRegistered, standings: results };
}

export async function createContest(input, actor) {
  const slug = input.slug || slugify(input.title);
  const contest = await Contest.create({ ...input, slug, createdBy: actor._id });
  return contest;
}

export async function registerForContest(slug, user) {
  const contest = await Contest.findOne({ slug, deletedAt: null });
  if (!contest) throw ApiError.notFound('Contest not found');
  if (contest.status === 'ended' || new Date(contest.end) < Date.now()) {
    throw ApiError.badRequest('Contest has ended');
  }

  const existing = await ContestRegistration.findOne({ contest: contest._id, user: user._id });
  if (existing) throw ApiError.conflict('You are already registered for this contest');

  await ContestRegistration.create({ contest: contest._id, user: user._id });
  return { message: 'Registered for contest' };
}

/**
 * Upload results (array of { studentId, rank, score }). Builds standings and
 * awards points by rank from the contest's pointsRule.
 */
export async function uploadResults(slug, entries, actor) {
  const contest = await Contest.findOne({ slug, deletedAt: null });
  if (!contest) throw ApiError.notFound('Contest not found');

  const pointsRule = contest.pointsRule || { 1: 20, 2: 15, 3: 10, participation: 5 };
  const results = [];
  const errors = [];

  for (const entry of entries) {
    const user = await User.findOne({ studentId: entry.studentId, deletedAt: null });
    if (!user) {
      errors.push({ studentId: entry.studentId, error: 'User not found' });
      continue;
    }

    const pts = entry.rank != null ? (pointsRule[entry.rank] ?? pointsRule.participation ?? 5) : (pointsRule.participation ?? 5);

    let result = await ContestResult.findOne({ contest: contest._id, user: user._id });
    if (result) {
      // Reverse previous award before re-awarding.
      await reversePoints({ userId: user._id, points: result.pointsAwarded, reason: 'contest_rank_recalc', refType: 'contest', refId: contest._id });
      result.rank = entry.rank;
      result.score = entry.score ?? 0;
      result.pointsAwarded = pts;
      await result.save();
    } else {
      result = await ContestResult.create({
        contest: contest._id,
        user: user._id,
        studentId: entry.studentId,
        rank: entry.rank,
        score: entry.score ?? 0,
        pointsAwarded: pts,
      });
    }

    await awardPoints({ userId: user._id, points: pts, reason: 'contest_rank', refType: 'contest', refId: contest._id });
    results.push(result);
  }

  return { results: results.length, errors };
}

export async function getStandings(slug) {
  const contest = await Contest.findOne({ slug, deletedAt: null });
  if (!contest) throw ApiError.notFound('Contest not found');
  return ContestResult.find({ contest: contest._id })
    .populate('user', 'name studentId')
    .sort({ rank: 1, score: -1 });
}

export default { listContests, getContest, createContest, registerForContest, uploadResults, getStandings };
