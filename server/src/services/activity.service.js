import ApiError from '../utils/ApiError.js';
import logger from '../utils/logger.js';
import { ActivityLog } from '../models/ActivityLog.js';

/**
 * Central activity-log service. Every state-changing admin action should call
 * `logActivity`. Non-throwing: a failed audit write must not break the main flow.
 */
export async function logActivity({ actor, action, entityType, entityId, description, meta = {}, ip }) {
  try {
    await ActivityLog.create({
      actor: actor?._id || actor,
      actorRole: actor?.role,
      action,
      entityType,
      entityId,
      description,
      meta,
      ip,
    });
  } catch (e) {
    logger.error('Failed to write activity log', { message: e.message });
  }
}

export async function listActivityLogs({ page = 1, limit = 20, action, actor, entityType } = {}) {
  const filter = {};
  if (action) filter.action = action;
  if (actor) filter.actor = actor;
  if (entityType) filter.entityType = entityType;

  const [total, rows] = await Promise.all([
    ActivityLog.countDocuments(filter),
    ActivityLog.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('actor', 'name email role'),
  ]);

  return { rows, total };
}

export default { logActivity, listActivityLogs };
