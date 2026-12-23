import { Schema, model } from 'mongoose';

/**
 * Problem of the Day / Week and curated Sheets are tracked separately.
 * This model stores the currently selected daily problem(s).
 */
const dailyProblemSchema = new Schema(
  {
    problem: { type: Schema.Types.ObjectId, ref: 'Problem', required: true },
    date: { type: Date, required: true, index: true },
    type: { type: String, enum: ['daily', 'weekly'], default: 'daily' },
    pickedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

dailyProblemSchema.index({ date: 1, type: 1 });

export const DailyProblem = model('DailyProblem', dailyProblemSchema);
export default DailyProblem;
