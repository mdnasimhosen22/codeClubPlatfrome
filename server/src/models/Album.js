import { Schema, model } from 'mongoose';

/**
 * Photo album, optionally tied to an event. Soft-deletable.
 */
const albumSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    event: { type: Schema.Types.ObjectId, ref: 'Event', default: null, index: true },
    cover: { url: String, public_id: String },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

albumSchema.index({ createdAt: -1 });

export const Album = model('Album', albumSchema);
export default Album;
