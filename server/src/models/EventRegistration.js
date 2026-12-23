import { Schema, model } from 'mongoose';

/**
 * One registration per user per event (unique index). When capacity is full the
 * registration is placed on the waitlist; cancelling a registered user
 * automatically promotes the oldest waitlist entry.
 */
const eventRegistrationSchema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: {
      type: String,
      enum: ['registered', 'waitlist', 'cancelled'],
      default: 'registered',
    },
    registeredAt: { type: Date, default: Date.now },
    promotedAt: { type: Date, default: null },
    cancelledAt: { type: Date, default: null },
    attended: { type: Boolean, default: false },
  },
  { timestamps: true },
);

eventRegistrationSchema.index({ event: 1, user: 1 }, { unique: true });
eventRegistrationSchema.index({ event: 1, status: 1 });

export const EventRegistration = model('EventRegistration', eventRegistrationSchema);
export default EventRegistration;
