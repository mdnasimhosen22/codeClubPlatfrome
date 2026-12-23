import { Schema, model } from 'mongoose';

const attachmentSchema = new Schema(
  {
    name: { type: String, trim: true },
    url: { type: String },
    public_id: { type: String },
  },
  { _id: false },
);

/**
 * Notice: audience is 'all' or a specific wing. Supports pinning and expiry.
 */
const noticeSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, default: '' },
    attachments: { type: [attachmentSchema], default: [] },

    audience: { type: String, enum: ['all', 'wing'], default: 'all' },
    wing: { type: Schema.Types.ObjectId, ref: 'Wing', default: null, index: true },

    pinned: { type: Boolean, default: false },
    expiry: { type: Date, default: null },

    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

noticeSchema.index({ audience: 1, pinned: -1, createdAt: -1 });
noticeSchema.index({ wing: 1, createdAt: -1 });

export const Notice = model('Notice', noticeSchema);
export default Notice;
