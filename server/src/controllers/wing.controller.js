import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse, { paginationMeta } from '../utils/ApiResponse.js';
import * as wingService from '../services/wing.service.js';

export const listWings = asyncHandler(async (req, res) => {
  const wings = await wingService.listWings();
  ApiResponse.ok(res, wings);
});

export const getWing = asyncHandler(async (req, res) => {
  const wing = await wingService.getWingBySlug(req.params.slug);
  ApiResponse.ok(res, wing);
});

export const getWingOverview = asyncHandler(async (req, res) => {
  const overview = await wingService.getWingOverview(req.params.slug);
  ApiResponse.ok(res, overview);
});

export const createWing = asyncHandler(async (req, res) => {
  const wing = await wingService.createWing(req.body, req.user);
  ApiResponse.created(res, wing);
});

export const updateWing = asyncHandler(async (req, res) => {
  const wing = await wingService.updateWing(req.params.slug, req.body, req.user);
  ApiResponse.ok(res, wing);
});

export const deleteWing = asyncHandler(async (req, res) => {
  const result = await wingService.deleteWing(req.params.slug, req.user);
  ApiResponse.ok(res, result);
});

export const joinWing = asyncHandler(async (req, res) => {
  const result = await wingService.joinWing(req.params.slug, req.user);
  ApiResponse.ok(res, result);
});

export const decideJoin = asyncHandler(async (req, res) => {
  const membership = await wingService.decideJoin(
    req.params.slug,
    req.body.userId,
    req.body.decision,
    req.user,
  );
  ApiResponse.ok(res, membership);
});

export const listMembers = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const { members, total } = await wingService.listMembers(req.params.slug, { page, limit });
  ApiResponse.ok(res, members, paginationMeta({ total, page, limit }));
});

export const listJoinRequests = asyncHandler(async (req, res) => {
  const requests = await wingService.listJoinRequests(req.params.slug);
  ApiResponse.ok(res, requests);
});

export const myWings = asyncHandler(async (req, res) => {
  const wings = await wingService.getUserWings(req.user._id);
  ApiResponse.ok(res, wings);
});

export default {
  listWings,
  getWing,
  getWingOverview,
  createWing,
  updateWing,
  deleteWing,
  joinWing,
  decideJoin,
  listMembers,
  listJoinRequests,
  myWings,
};
