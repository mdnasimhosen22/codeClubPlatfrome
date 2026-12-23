import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse, { paginationMeta } from '../utils/ApiResponse.js';
import * as noticeService from '../services/notice.service.js';

export const listNotices = asyncHandler(async (req, res) => {
  const { page, limit, audience, wing } = req.query;
  const { notices, total } = await noticeService.listNotices({ page, limit, audience, wing });
  ApiResponse.ok(res, notices, paginationMeta({ total, page, limit }));
});

export const createNotice = asyncHandler(async (req, res) => {
  const notice = await noticeService.createNotice(req.body, req.user);
  ApiResponse.created(res, notice);
});

export const updateNotice = asyncHandler(async (req, res) => {
  const notice = await noticeService.updateNotice(req.params.id, req.body, req.user);
  ApiResponse.ok(res, notice);
});

export const deleteNotice = asyncHandler(async (req, res) => {
  const result = await noticeService.deleteNotice(req.params.id, req.user);
  ApiResponse.ok(res, result);
});

export default { listNotices, createNotice, updateNotice, deleteNotice };
