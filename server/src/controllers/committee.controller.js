import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as committeeService from '../services/committee.service.js';

export const listCommittee = asyncHandler(async (req, res) => {
  const { year, type } = req.query;
  const members = await committeeService.listCommittee({ year, type });
  ApiResponse.ok(res, members);
});

export const listYears = asyncHandler(async (req, res) => {
  const years = await committeeService.listYears();
  ApiResponse.ok(res, years);
});

export const createMember = asyncHandler(async (req, res) => {
  const member = await committeeService.createMember(req.body, req.user);
  ApiResponse.created(res, member);
});

export const updateMember = asyncHandler(async (req, res) => {
  const member = await committeeService.updateMember(req.params.id, req.body);
  ApiResponse.ok(res, member);
});

export const deleteMember = asyncHandler(async (req, res) => {
  const result = await committeeService.deleteMember(req.params.id);
  ApiResponse.ok(res, result);
});

export default { listCommittee, listYears, createMember, updateMember, deleteMember };
