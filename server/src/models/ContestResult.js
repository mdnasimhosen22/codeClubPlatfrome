import { Schema, model } from 'mongoose';

/**
 * A contest result entry (one per user per contest, unique). Built by admin
 * CSV upload or manual entry; standings + points are derived from these.
 */
const contestResultSchema = new Schema(
  {
    contest: { type: Schema.Types.ObjectId, ref: 'Contest', required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    studentId: { type: String, trim: true },
    rank: { type: Number, default: null },
    score: { type: Number, default: 0 },
    pointsAwarded: { type: Number, default: 0 },
  },
  { timestamps: true },
);

contestResultSchema.index({ contest: 1, user: 1 }, { unique: true });
contestResultSchema.index({ contest: 1, rank: 1 });

export const ContestResult = model('ContestResult', contestResultSchema);
export default ContestResult;
