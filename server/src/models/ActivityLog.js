import { Schema, model } from 'mongoose';

/**
 * Audit trail: every state-changing admin action writes an ActivityLog entry.
 */
const activityLogSchema = new Schema(
  {
    actor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    actorRole: { type: String },
    action: { type: String, required: true }, // e.g. 'user.approve', 'event.create'
    entityType: { type: String }, // 'user', 'event', 'wing', ...
    entityId: { type: Schema.Types.ObjectId },
    description: { type: String },
    meta: { type: Schema.Types.Mixed, default: {} },
    ip: { type: String },
  },
  { timestamps: true },
);

activityLogSchema.index({ actor: 1, createdAt: -1 });
activityLogSchema.index({ entityType: 1, entityId: 1 });
activityLogSchema.index({ action: 1 });

export const ActivityLog = model('ActivityLog', activityLogSchema);
export default ActivityLog;
