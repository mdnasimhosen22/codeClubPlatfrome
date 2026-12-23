import { Schema, model } from 'mongoose';

/**
 * In-app notification. Auto-generated for approvals, registrations, reminders
 * and results.
 */
const notificationSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, default: 'info' }, // info, success, warning
    title: { type: String, required: true },
    body: { type: String, default: '' },
    link: { type: String, default: '' },
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });

export const Notification = model('Notification', notificationSchema);
export default Notification;
