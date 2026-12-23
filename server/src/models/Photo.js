import { Schema, model } from 'mongoose';

/**
 * A single photo inside an album. Images live on Cloudinary (public_id); we
 * never store bytes on disk.
 */
const photoSchema = new Schema(
  {
    album: { type: Schema.Types.ObjectId, ref: 'Album', required: true, index: true },
    url: { type: String, required: true },
    public_id: { type: String },
    caption: { type: String, default: '' },
    width: { type: Number },
    height: { type: Number },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

photoSchema.index({ album: 1, order: 1 });

export const Photo = model('Photo', photoSchema);
export default Photo;
