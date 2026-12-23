import { Schema, model } from 'mongoose';
import bcrypt from 'bcryptjs';
import { ROLES, USER_STATUS } from '../utils/constants.js';

/**
 * Central User model. Password is hashed with bcrypt (cost 10+).
 * Privacy fields (phone, email) are only returned to admins or the owner;
 * the controller layer strips them via select() for other users.
 */
const socialLinkSchema = new Schema(
  {
    label: { type: String, trim: true },
    url: { type: String, trim: true },
  },
  { _id: false },
);

const privacySchema = new Schema(
  {
    email: { type: String, enum: ['public', 'members', 'private'], default: 'private' },
    phone: { type: String, enum: ['public', 'members', 'private'], default: 'private' },
    studentId: { type: String, enum: ['public', 'members', 'private'], default: 'private' },
  },
  { _id: false },
);

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    studentId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    batch: { type: String, trim: true },
    session: { type: String, trim: true },
    phone: { type: String, trim: true },
    password: { type: String, required: true, select: false },

    role: { type: String, enum: ROLES, default: 'member' },
    status: {
      type: String,
      enum: Object.values(USER_STATUS),
      default: USER_STATUS.PENDING_VERIFICATION,
    },

    avatar: {
      url: String,
      public_id: String,
    },
    bio: { type: String, maxlength: 600, default: '' },
    skills: { type: [String], default: [] },

    links: {
      github: { type: String, trim: true },
      codeforces: { type: String, trim: true },
      leetcode: { type: String, trim: true },
      linkedin: { type: String, trim: true },
      website: { type: String, trim: true },
    },
    otherLinks: { type: [socialLinkSchema], default: [] },
    privacy: { type: privacySchema, default: () => ({}) },

    totalPoints: { type: Number, default: 0 },
    // Cache of "solves by difficulty" for leaderboard tie-break (more hard first).
    solveStats: {
      easy: { type: Number, default: 0 },
      medium: { type: Number, default: 0 },
      hard: { type: Number, default: 0 },
    },
    currentStreak: { type: Number, default: 0 },

    // Account lockout after failed logins.
    failedLoginAttempts: { type: Number, default: 0 },
    lockedUntil: { type: Date, default: null },

    emailVerifiedAt: { type: Date, default: null },
    approvedAt: { type: Date, default: null },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },

    // Hashed one-time tokens (raw value is emailed to the user).
    emailVerifyToken: { type: String, select: false },
    emailVerifyExpires: { type: Date, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },

    notificationPrefs: {
      emailImportant: { type: Boolean, default: true },
      emailReminders: { type: Boolean, default: true },
    },

    lastLoginAt: { type: Date, default: null },

    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

userSchema.index({ role: 1 });
userSchema.index({ status: 1 });
userSchema.index({ totalPoints: -1 });

/** Hash password before save (only when changed). */
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

/** Soft delete. */
userSchema.methods.softDelete = function softDelete() {
  this.deletedAt = new Date();
  return this.save();
};

/** Public-facing safe profile (privacy-aware). */
userSchema.methods.toPublic = function toPublic(requesterRole = 'guest') {
  const isSelfOrAdmin = false; // handled in controller where req.user is known
  return {
    id: this._id,
    name: this.name,
    avatar: this.avatar,
    role: this.role,
    batch: this.batch,
    skills: this.skills,
    bio: this.bio,
    links: this.links,
    totalPoints: this.totalPoints,
    solveStats: this.solveStats,
    currentStreak: this.currentStreak,
  };
};

export const User = model('User', userSchema);
export default User;
