import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse, { paginationMeta } from '../utils/ApiResponse.js';
import * as userService from '../services/user.service.js';
import { ROLES } from '../utils/constants.js';

/**
 * User controllers - self profile management and admin user management.
 */

export const getProfile = asyncHandler(async (req, res) => {
  const profile = await userService.getProfile(req.params.id, req.user);
  ApiResponse.ok(res, profile);
});

export const getProfileSelf = asyncHandler(async (req, res) => {
  const profile = await userService.getProfile(req.user._id, req.user);
  ApiResponse.ok(res, profile);
});

export const updateProfile = asyncHandler(async (req, res) => {
  const profile = await userService.updateProfile(req.user._id, req.body);
  ApiResponse.ok(res, profile);
});

export const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, q, role, status } = req.query;
  const { users, total } = await userService.listUsers({ page, limit, q, role, status });
  const meta = paginationMeta({ total, page, limit });
  const data = users.map((u) => userService.serializeUser(u, req.user));
  ApiResponse.ok(res, data, meta);
});

export const approveUser = asyncHandler(async (req, res) => {
  const user = await userService.approveUser(req.params.id, req.user);
  ApiResponse.ok(res, user);
});

export const rejectUser = asyncHandler(async (req, res) => {
  const user = await userService.rejectUser(req.params.id, req.user, req.body.reason);
  ApiResponse.ok(res, user);
});

export const changeRole = asyncHandler(async (req, res) => {
  const user = await userService.changeRole(req.params.id, req.body.role, req.user);
  ApiResponse.ok(res, user);
});

export const adminUpdateUser = asyncHandler(async (req, res) => {
  const user = await userService.adminUpdateUser(req.params.id, req.body, req.user);
  ApiResponse.ok(res, user);
});

export const adminDeleteUser = asyncHandler(async (req, res) => {
  const result = await userService.adminDeleteUser(req.params.id, req.user);
  ApiResponse.ok(res, result);
});

export const listRoles = asyncHandler(async (req, res) => {
  ApiResponse.ok(res, ROLES);
});

export default {
  getProfile,
  getProfileSelf,
  updateProfile,
  listUsers,
  approveUser,
  rejectUser,
  changeRole,
  adminUpdateUser,
  adminDeleteUser,
  listRoles,
};
