import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse, { paginationMeta } from '../utils/ApiResponse.js';
import * as resourceService from '../services/resource.service.js';

export const listResources = asyncHandler(async (req, res) => {
  const { page, limit, wing, type, level, q } = req.query;
  const { resources, total } = await resourceService.listResources({ page, limit, wing, type, level, q });
  ApiResponse.ok(res, resources, paginationMeta({ total, page, limit }));
});

export const createResource = asyncHandler(async (req, res) => {
  const resource = await resourceService.createResource(req.body, req.user);
  ApiResponse.created(res, resource);
});

export const updateResource = asyncHandler(async (req, res) => {
  const resource = await resourceService.updateResource(req.params.id, req.body);
  ApiResponse.ok(res, resource);
});

export const deleteResource = asyncHandler(async (req, res) => {
  const result = await resourceService.deleteResource(req.params.id);
  ApiResponse.ok(res, result);
});

export const listRoadmaps = asyncHandler(async (req, res) => {
  const roadmaps = await resourceService.listRoadmaps({ wing: req.query.wing });
  ApiResponse.ok(res, roadmaps);
});

export const createRoadmap = asyncHandler(async (req, res) => {
  const roadmap = await resourceService.createRoadmap(req.body, req.user);
  ApiResponse.created(res, roadmap);
});

export default { listResources, createResource, updateResource, deleteResource, listRoadmaps, createRoadmap };
