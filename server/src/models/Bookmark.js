import { Schema, model } from 'mongoose';

/**
 * A user's bookmarked ("solve later") problem. Unique {userId, problemId}.
 */
const bookmarkSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    problem: { type: Schema.Types.ObjectId, ref: 'Problem', required: true, index: true },
  },
  { timestamps: true },
);

bookmarkSchema.index({ user: 1, problem: 1 }, { unique: true });

export const Bookmark = model('Bookmark', bookmarkSchema);
export default Bookmark;
