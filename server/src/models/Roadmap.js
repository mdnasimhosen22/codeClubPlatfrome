import { Schema, model } from 'mongoose';

const stepSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    resources: [{ type: Schema.Types.ObjectId, ref: 'Resource' }],
  },
  { _id: false },
);

/**
 * Roadmap: an ordered list of steps (each with resources), scoped to a wing.
 */
const roadmapSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, default: '' },
    wing: { type: Schema.Types.ObjectId, ref: 'Wing', required: true, index: true },
    steps: { type: [stepSchema], default: [] },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export const Roadmap = model('Roadmap', roadmapSchema);
export default Roadmap;
