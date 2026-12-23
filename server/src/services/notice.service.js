import ApiError from '../utils/ApiError.js';
import { Notice } from '../models/Notice.js';
import { Wing } from '../models/Wing.js';
import { logActivity } from './activity.service.js';
import { isWingManager } from './wing.service.js';

export async function listNotices({ page = 1, limit = 20, audience, wing, includeExpired = false } = {}) {
  const filter = { deletedAt: null };
  if (audience) filter.audience = audience;
  if (wing) {
    filter.$or = [{ audience: 'all' }, { audience: 'wing', wing }];
  }
  if (!includeExpired) {
    filter.$or = (filter.$or || []).length
      ? filter.$or.map((c) => ({ ...c, $or: [{ expiry: null }, { expiry: { $gte: new Date() } }] }))
      : [{ expiry: null }, { expiry: { $gte: new Date() } }];
  }

  const [total, notices] = await Promise.all([
    Notice.countDocuments(filter),
    Notice.find(filter)
      .populate('wing', 'name slug')
      .sort({ pinned: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
  ]);

  return { notices, total };
}

export async function createNotice(input, actor) {
  if (input.wing && actor.role === 'wing_lead') {
    const wing = await Wing.findById(input.wing);
    if (!wing || !isWingManager(actor, wing)) {
      throw ApiError.forbidden('Wing leads can only post notices for their own wing');
    }
  }
  const notice = await Notice.create({ ...input, createdBy: actor._id });

  await logActivity({
    actor,
    action: 'notice.create',
    entityType: 'notice',
    entityId: notice._id,
    description: `Created notice "${notice.title}"`,
  });

  return notice;
}

export async function updateNotice(id, patch, actor) {
  const notice = await Notice.findById(id);
  if (!notice || notice.deletedAt) throw ApiError.notFound('Notice not found');

  const allowed = ['title', 'body', 'attachments', 'audience', 'wing', 'pinned', 'expiry'];
  for (const key of allowed) {
    if (patch[key] !== undefined) notice[key] = patch[key];
  }
  await notice.save();
  return notice;
}

export async function deleteNotice(id, actor) {
  const notice = await Notice.findById(id);
  if (!notice || notice.deletedAt) throw ApiError.notFound('Notice not found');
  notice.deletedAt = new Date();
  await notice.save();

  await logActivity({
    actor,
    action: 'notice.delete',
    entityType: 'notice',
    entityId: notice._id,
    description: `Deleted notice "${notice.title}"`,
  });

  return { message: 'Notice deleted' };
}

export default { listNotices, createNotice, updateNotice, deleteNotice };
