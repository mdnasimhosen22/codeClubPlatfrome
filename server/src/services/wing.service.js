import ApiError from '../utils/ApiError.js';
import { Wing } from '../models/Wing.js';
import { WingMembership } from '../models/WingMembership.js';
import { User } from '../models/User.js';
import { Notice } from '../models/Notice.js';
import { Event } from '../models/Event.js';
import { logActivity } from './activity.service.js';

function slugify(str) {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Is the user a lead/co-lead of this wing (by document fields)? */
export function isWingManager(user, wing) {
  if (!user) return false;
  const uid = String(user._id);
  if (['secretary', 'president', 'superadmin'].includes(user.role)) return true;
  if (wing.leadId && String(wing.leadId) === uid) return true;
  return wing.coLeadIds?.some((id) => String(id) === uid);
}

export async function listWings({ activeOnly = true } = {}) {
  const filter = { deletedAt: null };
  if (activeOnly) filter.isActive = true;
  const wings = await Wing.find(filter).sort({ name: 1 });

  const counts = await WingMembership.aggregate([
    { $match: { status: 'approved' } },
    { $group: { _id: '$wing', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

  return wings.map((w) => ({
    ...w.toObject(),
    memberCount: countMap.get(String(w._id)) || 0,
  }));
}

export async function getWingBySlug(slug) {
  const wing = await Wing.findOne({ slug, deletedAt: null });
  if (!wing) throw ApiError.notFound('Wing not found');

  const [memberCount, leadership, upcomingEvents] = await Promise.all([
    WingMembership.countDocuments({ wing: wing._id, status: 'approved' }),
    User.find({ _id: { $in: [wing.leadId, ...(wing.coLeadIds || [])].filter(Boolean) } }).select(
      'name avatar links bio',
    ),
    Event.find({ wing: wing._id, deletedAt: null, status: { $in: ['published', 'ongoing'] }, start: { $gte: new Date() } })
      .sort({ start: 1 })
      .limit(3),
  ]);

  return { ...wing.toObject(), memberCount, leadership, upcomingEvents };
}

export async function createWing(input, actor) {
  const slug = input.slug || slugify(input.name);
  const existing = await Wing.findOne({ slug });
  if (existing) throw ApiError.conflict('A wing with this slug already exists');

  const wing = await Wing.create({ ...input, slug, createdBy: actor._id });

  await logActivity({
    actor,
    action: 'wing.create',
    entityType: 'wing',
    entityId: wing._id,
    description: `Created wing ${wing.name}`,
  });

  return wing;
}

export async function updateWing(slug, patch, actor) {
  const wing = await Wing.findOne({ slug, deletedAt: null });
  if (!wing) throw ApiError.notFound('Wing not found');

  if (!isWingManager(actor, wing) && actor.role !== 'superadmin') {
    // admins (secretary/president) are covered by isWingManager; this is belt & braces
    throw ApiError.forbidden('You do not have permission to manage this wing');
  }

  const allowed = ['name', 'tagline', 'description', 'logo', 'cover', 'leadId', 'coLeadIds', 'enabledTabs', 'social', 'isActive'];
  for (const key of allowed) {
    if (patch[key] !== undefined) wing[key] = patch[key];
  }
  await wing.save();

  await logActivity({
    actor,
    action: 'wing.update',
    entityType: 'wing',
    entityId: wing._id,
    description: `Updated wing ${wing.name}`,
  });

  return wing;
}

export async function deleteWing(slug, actor) {
  const wing = await Wing.findOne({ slug, deletedAt: null });
  if (!wing) throw ApiError.notFound('Wing not found');

  wing.deletedAt = new Date();
  wing.isActive = false;
  await wing.save();

  await logActivity({
    actor,
    action: 'wing.delete',
    entityType: 'wing',
    entityId: wing._id,
    description: `Deleted wing ${wing.name}`,
  });

  return { message: 'Wing deleted' };
}

export async function joinWing(slug, user) {
  const wing = await Wing.findOne({ slug, deletedAt: null, isActive: true });
  if (!wing) throw ApiError.notFound('Wing not found');

  let membership = await WingMembership.findOne({ wing: wing._id, user: user._id });

  if (membership) {
    if (membership.status === 'approved') {
      throw ApiError.conflict('You are already a member of this wing');
    }
    if (membership.status === 'pending') {
      throw ApiError.conflict('Your join request is already pending');
    }
    // previously rejected → allow re-request
    membership.status = 'pending';
    membership.requestedAt = new Date();
    membership.decidedAt = null;
    membership.decidedBy = null;
    await membership.save();
    return { membership, message: 'Join request re-submitted' };
  }

  membership = await WingMembership.create({
    wing: wing._id,
    user: user._id,
    status: 'pending',
  });

  return { membership, message: 'Join request submitted' };
}

export async function decideJoin(slug, userId, decision, actor) {
  const wing = await Wing.findOne({ slug, deletedAt: null });
  if (!wing) throw ApiError.notFound('Wing not found');
  if (!isWingManager(actor, wing)) {
    throw ApiError.forbidden('You do not have permission to manage this wing');
  }

  const membership = await WingMembership.findOne({ wing: wing._id, user: userId });
  if (!membership) throw ApiError.notFound('Join request not found');

  membership.status = decision === 'approve' ? 'approved' : 'rejected';
  membership.decidedAt = new Date();
  membership.decidedBy = actor._id;
  await membership.save();

  await logActivity({
    actor,
    action: `wing.member_${membership.status}`,
    entityType: 'wing',
    entityId: wing._id,
    description: `${decision === 'approve' ? 'Approved' : 'Rejected'} join request for ${wing.name}`,
    meta: { userId },
  });

  return membership;
}

export async function listMembers(slug, { page = 1, limit = 20 } = {}) {
  const wing = await Wing.findOne({ slug, deletedAt: null });
  if (!wing) throw ApiError.notFound('Wing not found');

  const filter = { wing: wing._id, status: 'approved' };
  const [total, memberships] = await Promise.all([
    WingMembership.countDocuments(filter),
    WingMembership.find(filter)
      .populate('user', 'name avatar bio skills links totalPoints')
      .sort({ createdAt: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
  ]);

  return { members: memberships.map((m) => m.user), total };
}

export async function listJoinRequests(slug) {
  const wing = await Wing.findOne({ slug, deletedAt: null });
  if (!wing) throw ApiError.notFound('Wing not found');

  return WingMembership.find({ wing: wing._id, status: 'pending' }).populate(
    'user',
    'name email avatar batch',
  );
}

export async function getUserWings(userId) {
  const memberships = await WingMembership.find({ user: userId, status: 'approved' }).populate(
    'wing',
    'name slug logo tagline',
  );
  return memberships.map((m) => m.wing);
}

export async function getWingOverview(slug) {
  const wing = await Wing.findOne({ slug, deletedAt: null });
  if (!wing) throw ApiError.notFound('Wing not found');

  const [pinnedNotices, upcomingEvents] = await Promise.all([
    Notice.find({ wing: wing._id, deletedAt: null, $or: [{ expiry: null }, { expiry: { $gte: new Date() } }] })
      .sort({ pinned: -1, createdAt: -1 })
      .limit(5),
    Event.find({ wing: wing._id, deletedAt: null, status: { $in: ['published', 'ongoing'] }, start: { $gte: new Date() } })
      .sort({ start: 1 })
      .limit(5),
  ]);

  return { pinnedNotices, upcomingEvents };
}

export default {
  listWings,
  getWingBySlug,
  createWing,
  updateWing,
  joinWing,
  decideJoin,
  listMembers,
  listJoinRequests,
  getUserWings,
  getWingOverview,
  isWingManager,
};
