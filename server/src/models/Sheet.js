import { Schema, model } from 'mongoose';

/**
 * A curated problem sheet (e.g. "Beginner DP"), an ordered list of problems.
 */
const sheetSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, default: '' },
    wing: { type: Schema.Types.ObjectId, ref: 'Wing', default: null },
    problems: [{ type: Schema.Types.ObjectId, ref: 'Problem' }],
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export const Sheet = model('Sheet', sheetSchema);
export default Sheet;
