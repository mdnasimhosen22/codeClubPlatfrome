import { Schema, model } from 'mongoose';

/**
 * Blog: members write in markdown, submitted as pending; a moderator approves
 * or rejects (with a reason). Rendered content is sanitised.
 */
const blogSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    content: { type: String, required: true }, // markdown (sanitised on render)
    excerpt: { type: String, default: '' },
    cover: { url: String, public_id: String },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: { type: String, enum: ['pending', 'published', 'rejected'], default: 'pending', index: true },
    rejectReason: { type: String, default: '' },
    tags: { type: [String], default: [] },
    likes: { type: [Schema.Types.ObjectId], default: [] },
    publishedAt: { type: Date, default: null },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

blogSchema.index({ status: 1, publishedAt: -1 });
blogSchema.index({ title: 'text' });

export const Blog = model('Blog', blogSchema);
export default Blog;
