import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse, { paginationMeta } from '../utils/ApiResponse.js';
import * as contestService from '../services/contest.service.js';

export const listContests = asyncHandler(async (req, res) => {
  const { page, limit, wing, status } = req.query;
  const { contests, total } = await contestService.listContests({ page, limit, wing, status });
  ApiResponse.ok(res, contests, paginationMeta({ total, page, limit }));
});

export const getContest = asyncHandler(async (req, res) => {
  const contest = await contestService.getContest(req.params.slug, req.user?._id);
  ApiResponse.ok(res, contest);
});

export const createContest = asyncHandler(async (req, res) => {
  const contest = await contestService.createContest(req.body, req.user);
  ApiResponse.created(res, contest);
});

export const register = asyncHandler(async (req, res) => {
  const result = await contestService.registerForContest(req.params.slug, req.user);
  ApiResponse.ok(res, result);
});

export const uploadResults = asyncHandler(async (req, res) => {
  const result = await contestService.uploadResults(req.params.slug, req.body.entries, req.user);
  ApiResponse.ok(res, result);
});

export const getStandings = asyncHandler(async (req, res) => {
  const standings = await contestService.getStandings(req.params.slug);
  ApiResponse.ok(res, standings);
});

export default { listContests, getContest, createContest, register, uploadResults, getStandings };
