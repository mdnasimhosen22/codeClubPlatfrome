import { Schema, model } from 'mongoose';

/**
 * Discussion comment under a problem, with nested replies via `parent`.
 */
const commentSchema = new Schema(
  {
    problem: { type: Schema.Types.ObjectId, ref: 'Problem', required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    body: { type: String, required: true, maxlength: 5000 },
    parent: { type: Schema.Types.ObjectId, ref: 'Comment', default: null, index: true },
    isEditorial: { type: Boolean, default: false }, // hidden behind spoiler toggle
    likes: { type: [Schema.Types.ObjectId], default: [] },
  },
  { timestamps: true },
);

commentSchema.index({ problem: 1, createdAt: -1 });

export const Comment = model('Comment', commentSchema);
export default Comment;
