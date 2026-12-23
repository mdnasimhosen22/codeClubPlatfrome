import { Schema, model } from 'mongoose';

/**
 * Project showcase. Submitted as pending, approved/rejected by moderator.
 * Up to 5 screenshots, team members, wing, featured flag.
 */
const projectSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    techStack: { type: [String], default: [] },
    github: { type: String, trim: true },
    liveUrl: { type: String, trim: true },
    screenshots: { type: [{ url: String, public_id: String }], default: [] },
    teamMembers: { type: [{ name: String, link: String }], default: [] },
    wing: { type: Schema.Types.ObjectId, ref: 'Wing', default: null, index: true },
    year: { type: Number, default: () => new Date().getFullYear() },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
    rejectReason: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    likes: { type: [Schema.Types.ObjectId], default: [] },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },

    // Project assignment workflow:
    // kind 'task'       = leader-defined requirement (what to build, has SRS)
    // kind 'submission' = member's completed work (linked to a task via taskRef)
    kind: { type: String, enum: ['task', 'submission'], default: 'task', index: true },
    srs: { url: String, name: String, public_id: String }, // SRS doc (link or base64)
    taskRef: { type: Schema.Types.ObjectId, ref: 'Project', default: null, index: true },
    submittedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },

    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

projectSchema.index({ status: 1, year: -1 });
projectSchema.index({ wing: 1, techStack: 1 });

export const Project = model('Project', projectSchema);
export default Project;
