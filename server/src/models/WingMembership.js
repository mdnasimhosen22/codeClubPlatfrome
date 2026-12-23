import { Schema, model } from 'mongoose';

/**
 * Membership of a user in a wing, with a join-request workflow:
 * pending -> approved | rejected. A member can join several wings.
 */
const wingMembershipSchema = new Schema(
  {
    wing: { type: Schema.Types.ObjectId, ref: 'Wing', required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    requestedAt: { type: Date, default: Date.now },
    decidedAt: { type: Date, default: null },
    decidedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true },
);

// One membership record per (wing, user) - but allow re-request after rejection
// by using a non-unique index and upserting on status change.
wingMembershipSchema.index({ wing: 1, user: 1 }, { unique: false });
wingMembershipSchema.index({ wing: 1, status: 1 });

export const WingMembership = model('WingMembership', wingMembershipSchema);
export default WingMembership;
