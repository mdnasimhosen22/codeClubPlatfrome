import { Schema, model } from 'mongoose';

/**
 * Immutable audit trail of every point change. `points` may be negative
 * (e.g. unmarking a solve). `User.totalPoints` is a cache of this log's sum.
 */
const pointLogSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    points: { type: Number, required: true },
    reason: { type: String, required: true }, // 'problem_solve', 'contest_rank', ...
    refType: { type: String }, // 'problem', 'contest', 'event', ...
    refId: { type: Schema.Types.ObjectId },
  },
  { timestamps: true },
);

pointLogSchema.index({ user: 1, createdAt: -1 });
pointLogSchema.index({ user: 1, refType: 1, refId: 1 });

export const PointLog = model('PointLog', pointLogSchema);
export default PointLog;
