import { Schema, model } from 'mongoose';

/**
 * Application to a recruitment drive. Status flow:
 * pending → shortlisted → interview → accepted/rejected.
 */
const applicationSchema = new Schema(
  {
    drive: { type: Schema.Types.ObjectId, ref: 'RecruitmentDrive', required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    firstChoice: { type: Schema.Types.ObjectId, ref: 'Wing' },
    secondChoice: { type: Schema.Types.ObjectId, ref: 'Wing' },
    skills: { type: [String], default: [] },
    motivation: { type: String, default: '' },
    experience: { type: String, default: '' },
    status: { type: String, enum: ['pending', 'shortlisted', 'interview', 'accepted', 'rejected'], default: 'pending' },
    interviewTime: { type: Date, default: null },
    notes: { type: String, default: '' },
  },
  { timestamps: true },
);

applicationSchema.index({ drive: 1, user: 1 }, { unique: true });
applicationSchema.index({ drive: 1, status: 1 });

export const Application = model('Application', applicationSchema);
export default Application;
