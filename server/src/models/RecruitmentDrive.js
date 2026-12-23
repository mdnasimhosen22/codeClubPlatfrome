import { Schema, model } from 'mongoose';

/**
 * A recruitment drive with open/close dates.
 */
const recruitmentDriveSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    opensAt: { type: Date, required: true },
    closesAt: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

export const RecruitmentDrive = model('RecruitmentDrive', recruitmentDriveSchema);
export default RecruitmentDrive;
