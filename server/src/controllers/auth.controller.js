import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import authService, { refreshCookieOptions } from '../services/auth.service.js';
import * as userService from '../services/user.service.js';

/**
 * Auth controllers - thin request/response layer; business logic in services.
 */

export const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  ApiResponse.created(res, result);
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const result = await authService.verifyEmail(req.body.token);
  ApiResponse.ok(res, result);
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body, req);
  res.cookie('cc_refresh', result.refreshToken, refreshCookieOptions());
  ApiResponse.ok(res, {
    user: result.user,
    accessToken: result.accessToken,
    expiresIn: result.expiresIn,
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.cc_refresh;
  const result = await authService.refreshTokens(token, req);
  res.cookie('cc_refresh', result.refreshToken, refreshCookieOptions());
  ApiResponse.ok(res, {
    user: result.user,
    accessToken: result.accessToken,
    expiresIn: result.expiresIn,
  });
});

export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.cc_refresh;
  const result = await authService.logout(token, req);
  res.clearCookie('cc_refresh', { path: '/api/v1/auth' });
  ApiResponse.ok(res, result);
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgotPassword(req.body.email);
  ApiResponse.ok(res, result);
});

export const resetPassword = asyncHandler(async (req, res) => {
  const result = await authService.resetPassword(req.body.token, req.body.password);
  ApiResponse.ok(res, result);
});

export const changePassword = asyncHandler(async (req, res) => {
  const result = await authService.changePassword(
    req.user,
    req.body.currentPassword,
    req.body.newPassword,
  );
  ApiResponse.ok(res, result);
});

export const me = asyncHandler(async (req, res) => {
  const profile = await userService.getProfile(req.user._id, req.user);
  ApiResponse.ok(res, profile);
});

export default {
  register,
  verifyEmail,
  login,
  refresh,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
  me,
};
