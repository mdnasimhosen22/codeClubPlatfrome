import { Schema, model } from 'mongoose';

/**
 * Learning resource: video, book, article, slide or cheatsheet. URL or a
 * Cloudinary-hosted file. Max file size 10 MB (enforced on upload).
 */
const resourceSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    type: { type: String, enum: ['video', 'book', 'article', 'slide', 'cheatsheet'], required: true },
    url: { type: String, trim: true },
    file: { url: String, public_id: String },
    wing: { type: Schema.Types.ObjectId, ref: 'Wing', default: null, index: true },
    level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    tags: { type: [String], default: [] },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

resourceSchema.index({ wing: 1, level: 1, type: 1 });
resourceSchema.index({ title: 'text' });

export const Resource = model('Resource', resourceSchema);
export default Resource;
