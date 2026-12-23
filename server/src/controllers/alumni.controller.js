import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as alumniService from '../services/alumni.service.js';

export const listAlumni = asyncHandler(async (req, res) => {
  const alumni = await alumniService.listAlumni(req.query);
  ApiResponse.ok(res, alumni);
});

export const createAlumni = asyncHandler(async (req, res) => {
  const alumni = await alumniService.createAlumni(req.body);
  ApiResponse.created(res, alumni);
});

export const updateAlumni = asyncHandler(async (req, res) => {
  const alumni = await alumniService.updateAlumni(req.params.id, req.body);
  ApiResponse.ok(res, alumni);
});

export const deleteAlumni = asyncHandler(async (req, res) => {
  const result = await alumniService.deleteAlumni(req.params.id);
  ApiResponse.ok(res, result);
});

export default { listAlumni, createAlumni, updateAlumni, deleteAlumni };
