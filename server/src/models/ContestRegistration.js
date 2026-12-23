import { Schema, model } from 'mongoose';

/**
 * One registration per user per contest (unique index).
 */
const contestRegistrationSchema = new Schema(
  {
    contest: { type: Schema.Types.ObjectId, ref: 'Contest', required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    registeredAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

contestRegistrationSchema.index({ contest: 1, user: 1 }, { unique: true });

export const ContestRegistration = model('ContestRegistration', contestRegistrationSchema);
export default ContestRegistration;
