import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse, { paginationMeta } from '../utils/ApiResponse.js';
import { listActivityLogs } from '../services/activity.service.js';
import { getSettings as getSiteSettings, updateSettings as updateSiteSettings } from '../services/setting.service.js';
import { User } from '../models/User.js';
import { Wing } from '../models/Wing.js';
import { Event } from '../models/Event.js';
import { Contest } from '../models/Contest.js';
import { Attendance } from '../models/Attendance.js';
import { EventRegistration } from '../models/EventRegistration.js';
import { WingMembership } from '../models/WingMembership.js';
import { Solve } from '../models/Solve.js';

export const getActivityLogs = asyncHandler(async (req, res) => {
  const { page, limit, action, actor, entityType } = req.query;
  const { rows, total } = await listActivityLogs({ page, limit, action, actor, entityType });
  const meta = paginationMeta({ total, page, limit });
  ApiResponse.ok(res, rows, meta);
});

export const getSettings = asyncHandler(async (req, res) => {
  const settings = await getSiteSettings();
  ApiResponse.ok(res, settings);
});

export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await updateSiteSettings(req.body);
  ApiResponse.ok(res, settings);
});

export const getStats = asyncHandler(async (req, res) => {
  const now = new Date();

  const [members, pendingApprovals, activeWings, upcomingEvents, activeContests] = await Promise.all([
    User.countDocuments({ deletedAt: null, role: { $ne: 'superadmin' } }),
    User.countDocuments({ deletedAt: null, status: { $in: ['pending_verification', 'pending_approval'] } }),
    Wing.countDocuments({ isActive: true }),
    Event.countDocuments({ deletedAt: null, status: 'published', start: { $gte: now } }),
    Contest.countDocuments({ deletedAt: null, status: { $in: ['upcoming', 'running'] } }),
  ]);

  // Member growth over the last 6 months.
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);
  const growth = await User.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo }, deletedAt: null } },
    { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  // Members per wing.
  const membersPerWing = await WingMembership.aggregate([
    { $match: { status: 'approved' } },
    { $group: { _id: '$wing', count: { $sum: 1 } } },
    { $lookup: { from: 'wings', localField: '_id', foreignField: '_id', as: 'w' } },
    { $unwind: '$w' },
    { $project: { wing: '$w.name', count: 1 } },
    { $sort: { count: -1 } },
  ]);

  // Attendance rate (aggregate across events).
  const attendance = await Attendance.aggregate([
    { $group: { _id: null, present: { $sum: 1 } } },
  ]);
  const registrations = await EventRegistration.aggregate([
    { $match: { status: 'registered' } },
    { $group: { _id: null, total: { $sum: 1 } } },
  ]);
  const present = attendance[0]?.present || 0;
  const regTotal = registrations[0]?.total || 0;
  const attendanceRate = regTotal ? Math.round((present / regTotal) * 100) : 0;

  // Most active solvers.
  const topSolvers = await Solve.aggregate([
    { $group: { _id: '$user', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 5 },
    { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'u' } },
    { $unwind: '$u' },
    { $project: { name: '$u.name', solved: '$count' } },
  ]);

  ApiResponse.ok(res, {
    members,
    pendingApprovals,
    activeWings,
    upcomingEvents,
    activeContests,
    memberGrowth: growth.map((g) => ({ month: g._id, count: g.count })),
    membersPerWing,
    attendanceRate,
    topSolvers,
  });
});

export default { getActivityLogs, getSettings, updateSettings, getStats };
