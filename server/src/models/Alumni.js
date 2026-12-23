import { Schema, model } from 'mongoose';

/**
 * Alumni profile (batch, company, position, LinkedIn) and mentorship offers.
 */
const alumniSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true, trim: true },
    batch: { type: String, trim: true },
    company: { type: String, trim: true },
    position: { type: String, trim: true },
    linkedin: { type: String, trim: true },
    photo: { url: String, public_id: String },
    bio: { type: String, default: '' },
    offersMentorship: { type: Boolean, default: false },
  },
  { timestamps: true },
);

alumniSchema.index({ batch: 1 });

export const Alumni = model('Alumni', alumniSchema);
export default Alumni;
