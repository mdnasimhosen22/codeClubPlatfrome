import { Schema, model } from 'mongoose';

const contestProblemSchema = new Schema(
  {
    label: { type: String, trim: true }, // e.g. 'A'
    title: { type: String, trim: true },
    url: { type: String, trim: true },
  },
  { _id: false },
);

/**
 * Contest: start/end, external url, problem list, rules, optional wing scope,
 * team flag and a points rule (per-rank scoring).
 */
const contestSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, default: '' },
    start: { type: Date, required: true },
    end: { type: Date, required: true },
    externalUrl: { type: String, trim: true },
    problems: { type: [contestProblemSchema], default: [] },
    rules: { type: String, default: '' },
    wing: { type: Schema.Types.ObjectId, ref: 'Wing', default: null, index: true },
    isTeam: { type: Boolean, default: false },
    status: { type: String, enum: ['upcoming', 'running', 'ended'], default: 'upcoming' },
    // Points rule: { 1: 20, 2: 15, 3: 10, participation: 5 }
    pointsRule: { type: Schema.Types.Mixed, default: () => ({ 1: 20, 2: 15, 3: 10, participation: 5 }) },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

contestSchema.index({ status: 1, start: -1 });
contestSchema.index({ wing: 1, start: -1 });

export const Contest = model('Contest', contestSchema);
export default Contest;
