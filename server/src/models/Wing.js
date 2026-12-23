import { Schema, model } from 'mongoose';

/**
 * Wings are data, not hard-coded pages. One reusable Wing page template is
 * rendered by slug (/wings/:slug). `enabledTabs` controls which tabs show.
 */
const socialSchema = new Schema(
  {
    label: { type: String },
    url: { type: String },
  },
  { _id: false },
);

const wingSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true, lowercase: true },
    tagline: { type: String, trim: true },
    description: { type: String },

    logo: { url: String, public_id: String },
    cover: { url: String, public_id: String },

    leadId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    coLeadIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],

    isActive: { type: Boolean, default: true },

    // Which tabs render on the wing public page. Anything not listed is hidden.
    enabledTabs: {
      type: [
        {
          type: String,
          enum: ['overview', 'events', 'resources', 'problems', 'projects', 'members', 'leaderboard', 'gallery'],
        },
      ],
      default: ['overview', 'events', 'members'],
    },

    social: { type: [socialSchema], default: [] },

    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

wingSchema.index({ isActive: 1 });
wingSchema.index({ name: 'text' });

export const Wing = model('Wing', wingSchema);
export default Wing;
