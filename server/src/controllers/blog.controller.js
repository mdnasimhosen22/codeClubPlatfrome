import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse, { paginationMeta } from '../utils/ApiResponse.js';
import * as blogService from '../services/blog.service.js';

export const listBlogs = asyncHandler(async (req, res) => {
  const { page, limit, status, q } = req.query;
  const { blogs, total } = await blogService.listBlogs({ page, limit, status: status || 'published', q });
  ApiResponse.ok(res, blogs, paginationMeta({ total, page, limit }));
});

export const getBlog = asyncHandler(async (req, res) => {
  const blog = await blogService.getBlog(req.params.slug);
  ApiResponse.ok(res, blog);
});

export const submitBlog = asyncHandler(async (req, res) => {
  const blog = await blogService.submitBlog(req.body, req.user);
  ApiResponse.created(res, blog);
});

export const setStatus = asyncHandler(async (req, res) => {
  const blog = await blogService.setBlogStatus(req.params.slug, req.body.status, req.body.rejectReason, req.user);
  ApiResponse.ok(res, blog);
});

export const toggleLike = asyncHandler(async (req, res) => {
  const result = await blogService.toggleLike(req.params.slug, req.user._id);
  ApiResponse.ok(res, result);
});

export default { listBlogs, getBlog, submitBlog, setStatus, toggleLike };
