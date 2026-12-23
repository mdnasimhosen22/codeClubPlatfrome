import { Notification } from '../models/Notification.js';

export async function notify(userId, { type = 'info', title, body = '', link = '' }) {
  return Notification.create({ user: userId, type, title, body, link });
}

export async function notifyMany(userIds, { type = 'info', title, body = '', link = '' }) {
  if (!userIds?.length) return [];
  return Notification.insertMany(userIds.map((user) => ({ user, type, title, body, link })));
}

export async function listNotifications(userId, { page = 1, limit = 20 } = {}) {
  const filter = { user: userId };
  const [total, notifications] = await Promise.all([
    Notification.countDocuments(filter),
    Notification.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
  ]);
  return { notifications, total };
}

export async function unreadCount(userId) {
  return Notification.countDocuments({ user: userId, isRead: false });
}

export async function markRead(userId, id = null) {
  const filter = id ? { _id: id, user: userId } : { user: userId, isRead: false };
  await Notification.updateMany(filter, { isRead: true });
  return { message: 'Marked as read' };
}

export default { notify, notifyMany, listNotifications, unreadCount, markRead };
