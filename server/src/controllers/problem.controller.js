import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse, { paginationMeta } from '../utils/ApiResponse.js';
import * as problemService from '../services/problem.service.js';

export const listProblems = asyncHandler(async (req, res) => {
  const { page, limit, q, difficulty, platform, tags, wing, status } = req.query;
  const { problems, total } = await problemService.listProblems({
    page, limit, q, difficulty, platform, tags, wing, status, userId: req.user?._id,
  });
  ApiResponse.ok(res, problems, paginationMeta({ total, page, limit }));
});

export const getProblem = asyncHandler(async (req, res) => {
  const problem = await problemService.getProblem(req.params.id, req.user?._id);
  ApiResponse.ok(res, problem);
});

export const createProblem = asyncHandler(async (req, res) => {
  const problem = await problemService.createProblem(req.body, req.user);
  ApiResponse.created(res, problem);
});

export const updateProblem = asyncHandler(async (req, res) => {
  const problem = await problemService.updateProblem(req.params.id, req.body);
  ApiResponse.ok(res, problem);
});

export const deleteProblem = asyncHandler(async (req, res) => {
  const result = await problemService.softDeleteProblem(req.params.id);
  ApiResponse.ok(res, result);
});

export const markSolved = asyncHandler(async (req, res) => {
  const result = await problemService.markSolved(req.params.id, req.user);
  ApiResponse.ok(res, result);
});

export const unmarkSolved = asyncHandler(async (req, res) => {
  const result = await problemService.unmarkSolved(req.params.id, req.user);
  ApiResponse.ok(res, result);
});

export const toggleBookmark = asyncHandler(async (req, res) => {
  const result = await problemService.toggleBookmark(req.params.id, req.user);
  ApiResponse.ok(res, result);
});

export const listBookmarks = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const { bookmarks, total } = await problemService.listBookmarks(req.user._id, { page, limit });
  ApiResponse.ok(res, bookmarks, paginationMeta({ total, page, limit }));
});

export const getProgress = asyncHandler(async (req, res) => {
  const progress = await problemService.getProgress(req.user._id);
  ApiResponse.ok(res, progress);
});

export const listComments = asyncHandler(async (req, res) => {
  const comments = await problemService.listComments(req.params.id);
  ApiResponse.ok(res, comments);
});

export const addComment = asyncHandler(async (req, res) => {
  const comment = await problemService.addComment(req.params.id, req.user, req.body);
  ApiResponse.created(res, comment);
});

export const getDailyProblem = asyncHandler(async (req, res) => {
  const data = await problemService.getDailyProblem();
  ApiResponse.ok(res, data);
});

export default {
  listProblems,
  getProblem,
  createProblem,
  updateProblem,
  deleteProblem,
  markSolved,
  unmarkSolved,
  toggleBookmark,
  listBookmarks,
  getProgress,
  listComments,
  addComment,
  getDailyProblem,
};
