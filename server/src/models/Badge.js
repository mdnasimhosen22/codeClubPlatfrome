import { Schema, model } from 'mongoose';

const badgeSchema = new Schema(
  {
    key: { type: String, required: true, unique: true }, // 'first_solve', 'streak_7', 'contest_winner'
    name: { type: String, required: true },
    description: { type: String, default: '' },
    icon: { type: String, default: '🏅' },
  },
  { timestamps: true },
);

const userBadgeSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    badge: { type: Schema.Types.ObjectId, ref: 'Badge', required: true },
    awardedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

userBadgeSchema.index({ user: 1, badge: 1 }, { unique: true });

export const Badge = model('Badge', badgeSchema);
export const UserBadge = model('UserBadge', userBadgeSchema);
