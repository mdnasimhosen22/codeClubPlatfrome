import { Schema, model } from 'mongoose';

/**
 * Committee members (current and past), plus advisors/faculty.
 * Archived by year via the `year` field.
 */
const committeeMemberSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    position: { type: String, required: true, trim: true }, // e.g. 'President', 'Wing Lead'
    type: { type: String, enum: ['committee', 'advisor'], default: 'committee' },
    wing: { type: Schema.Types.ObjectId, ref: 'Wing', default: null },
    photo: { url: String, public_id: String },
    links: {
      email: { type: String, trim: true },
      github: { type: String, trim: true },
      linkedin: { type: String, trim: true },
    },
    bio: { type: String, default: '' },
    year: { type: Number, required: true, index: true }, // committee session year
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

committeeMemberSchema.index({ year: -1, order: 1 });
committeeMemberSchema.index({ type: 1, year: -1 });

export const CommitteeMember = model('CommitteeMember', committeeMemberSchema);
export default CommitteeMember;
