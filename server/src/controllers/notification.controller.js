import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse, { paginationMeta } from '../utils/ApiResponse.js';
import * as notificationService from '../services/notification.service.js';

export const listNotifications = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const { notifications, total } = await notificationService.listNotifications(req.user._id, { page, limit });
  ApiResponse.ok(res, notifications, paginationMeta({ total, page, limit }));
});

export const unreadCount = asyncHandler(async (req, res) => {
  const count = await notificationService.unreadCount(req.user._id);
  ApiResponse.ok(res, { count });
});

export const markRead = asyncHandler(async (req, res) => {
  const result = await notificationService.markRead(req.user._id, req.params.id || null);
  ApiResponse.ok(res, result);
});

export default { listNotifications, unreadCount, markRead };
