import { Schema, model } from 'mongoose';
import { DEFAULT_POINT_RULES } from '../utils/constants.js';

/**
 * Singleton key/value store for site settings: club info, social links and the
 * editable point rules. We keep a single document with `key: 'site'`.
 */
const settingSchema = new Schema(
  {
    key: { type: String, unique: true, default: 'site', index: true },

    club: {
      name: { type: String, default: 'CodeClub Platform' },
      tagline: { type: String, default: 'Where programmers are made' },
      about: { type: String, default: '' },
      logo: { url: String, public_id: String },
      email: { type: String },
      address: { type: String },
    },

    social: {
      facebook: { type: String, default: '' },
      github: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      youtube: { type: String, default: '' },
      discord: { type: String, default: '' },
    },

    points: {
      solveEasy: { type: Number, default: DEFAULT_POINT_RULES.solveEasy },
      solveMedium: { type: Number, default: DEFAULT_POINT_RULES.solveMedium },
      solveHard: { type: Number, default: DEFAULT_POINT_RULES.solveHard },
      dailyProblemBonus: { type: Number, default: DEFAULT_POINT_RULES.dailyProblemBonus },
      eventAttendance: { type: Number, default: DEFAULT_POINT_RULES.eventAttendance },
      contestParticipation: { type: Number, default: DEFAULT_POINT_RULES.contestParticipation },
      projectApprove: { type: Number, default: DEFAULT_POINT_RULES.projectApprove },
      blogApprove: { type: Number, default: DEFAULT_POINT_RULES.blogApprove },
    },
  },
  { timestamps: true },
);

export const Setting = model('Setting', settingSchema);
export default Setting;
