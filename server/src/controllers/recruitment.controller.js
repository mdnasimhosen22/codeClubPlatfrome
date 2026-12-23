import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as recruitmentService from '../services/recruitment.service.js';

export const listDrives = asyncHandler(async (req, res) => {
  const drives = await recruitmentService.listDrives();
  ApiResponse.ok(res, drives);
});

export const createDrive = asyncHandler(async (req, res) => {
  const drive = await recruitmentService.createDrive(req.body, req.user);
  ApiResponse.created(res, drive);
});

export const apply = asyncHandler(async (req, res) => {
  const app = await recruitmentService.apply(req.params.driveId, req.body, req.user);
  ApiResponse.created(res, app);
});

export const listApplications = asyncHandler(async (req, res) => {
  const apps = await recruitmentService.listApplications(req.params.driveId, { status: req.query.status });
  ApiResponse.ok(res, apps);
});

export const setApplicationStatus = asyncHandler(async (req, res) => {
  const app = await recruitmentService.setApplicationStatus(req.params.id, req.body.status, req.body, req.user);
  ApiResponse.ok(res, app);
});

export default { listDrives, createDrive, apply, listApplications, setApplicationStatus };
