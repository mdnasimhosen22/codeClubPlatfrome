import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse, { paginationMeta } from '../utils/ApiResponse.js';
import * as attendanceService from '../services/attendance.service.js';

export const getToken = asyncHandler(async (req, res) => {
  const { token, expiresIn } = attendanceService.getAttendanceToken(req.params.eventId);
  ApiResponse.ok(res, { token, expiresIn });
});

export const scan = asyncHandler(async (req, res) => {
  const result = await attendanceService.scanAttendance(req.body.eventId, req.user, req.body.token);
  ApiResponse.ok(res, result);
});

export const mark = asyncHandler(async (req, res) => {
  const attendance = await attendanceService.markAttendance(req.params.eventId, req.body.userId, req.user, 'manual');
  ApiResponse.created(res, attendance);
});

export const listEventAttendance = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const { rows, total } = await attendanceService.listEventAttendance(req.params.eventId, { page, limit });
  ApiResponse.ok(res, rows, paginationMeta({ total, page, limit }));
});

export const myAttendance = asyncHandler(async (req, res) => {
  const rows = await attendanceService.listUserAttendance(req.user._id);
  ApiResponse.ok(res, rows);
});

export const getRate = asyncHandler(async (req, res) => {
  const rate = await attendanceService.getAttendanceRate(req.params.eventId);
  ApiResponse.ok(res, rate);
});

export default { getToken, scan, mark, listEventAttendance, myAttendance, getRate };
