import { Schema, model } from 'mongoose';
import { PROBLEM_DIFFICULTIES, PROBLEM_PLATFORMS } from '../utils/constants.js';

/**
 * Problem links to an external platform (Codeforces, LeetCode, ...). No online
 * judge on this site — only tracking, solving status and points.
 */
const problemSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    externalUrl: { type: String, required: true, trim: true },
    platform: { type: String, enum: PROBLEM_PLATFORMS, required: true },
    tags: { type: [String], default: [], index: true },
    difficulty: { type: String, enum: PROBLEM_DIFFICULTIES, default: 'easy' },
    rating: { type: Number, default: null },
    wing: { type: Schema.Types.ObjectId, ref: 'Wing', default: null, index: true },
    // Optional per-problem point override; otherwise derived from difficulty.
    points: { type: Number, default: null },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

problemSchema.index({ title: 'text' });
problemSchema.index({ tags: 1, difficulty: 1, platform: 1 });

export const Problem = model('Problem', problemSchema);
export default Problem;
