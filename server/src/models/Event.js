import { Schema, model } from 'mongoose';
import { EVENT_TYPES, EVENT_STATUS } from '../utils/constants.js';

const speakerSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, trim: true },
    link: { type: String, trim: true },
  },
  { _id: false },
);

/**
 * Event: workshop, seminar, contest, hackathon or meetup. Soft-deletable.
 */
const eventSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true, lowercase: true },
    type: { type: String, enum: EVENT_TYPES, default: 'workshop' },
    description: { type: String, default: '' },
    banner: { url: String, public_id: String },

    start: { type: Date, required: true },
    end: { type: Date, required: true },
    venue: { type: String, trim: true },
    onlineLink: { type: String, trim: true },
    speakers: { type: [speakerSchema], default: [] },

    wing: { type: Schema.Types.ObjectId, ref: 'Wing', index: true },

    capacity: { type: Number, default: 0 }, // 0 = unlimited
    registrationDeadline: { type: Date },

    status: { type: String, enum: EVENT_STATUS, default: 'draft' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },

    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

eventSchema.index({ status: 1, start: -1 });
eventSchema.index({ wing: 1, start: -1 });
eventSchema.index({ title: 'text' });

export const Event = model('Event', eventSchema);
export default Event;
