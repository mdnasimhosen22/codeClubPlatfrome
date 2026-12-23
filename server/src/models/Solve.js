import { Schema, model } from 'mongoose';

/**
 * A user's solved problem. Unique {userId, problemId} prevents double points.
 */
const solveSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    problem: { type: Schema.Types.ObjectId, ref: 'Problem', required: true, index: true },
    solvedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

solveSchema.index({ user: 1, problem: 1 }, { unique: true });
solveSchema.index({ user: 1, solvedAt: -1 });

export const Solve = model('Solve', solveSchema);
export default Solve;
