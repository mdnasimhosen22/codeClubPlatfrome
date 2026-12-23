import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse, { paginationMeta } from '../utils/ApiResponse.js';
import * as projectService from '../services/project.service.js';

export const listProjects = asyncHandler(async (req, res) => {
  const { page, limit, wing, tech, year, featured, status, kind } = req.query;
  const { projects, total } = await projectService.listProjects({ page, limit, wing, tech, year, featured, status, kind });
  ApiResponse.ok(res, projects, paginationMeta({ total, page, limit }));
});

export const getProject = asyncHandler(async (req, res) => {
  const project = await projectService.getProject(req.params.slug);
  ApiResponse.ok(res, project);
});

/**
 * Create a project. Leaders/officers create `kind: 'task'` (with SRS);
 * members submit `kind: 'submission'`.
 */
export const createProject = asyncHandler(async (req, res) => {
  const isOfficer = ['moderator', 'wing_lead', 'secretary', 'president', 'superadmin'].includes(req.user.role);
  const wantTask = req.body.kind === 'task';

  let project;
  if (wantTask && isOfficer) {
    project = await projectService.createTask(req.body, req.user);
  } else {
    project = await projectService.submitProject(req.body, req.user);
  }
  ApiResponse.created(res, project);
});

export const setStatus = asyncHandler(async (req, res) => {
  const project = await projectService.setProjectStatus(req.params.slug, req.body.status, req.body, req.user);
  ApiResponse.ok(res, project);
});

export const listSubmissions = asyncHandler(async (req, res) => {
  const submissions = await projectService.listTaskSubmissions(req.params.id);
  ApiResponse.ok(res, submissions);
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await projectService.updateProject(req.params.slug, req.body);
  ApiResponse.ok(res, project);
});

export const deleteProject = asyncHandler(async (req, res) => {
  const result = await projectService.deleteProject(req.params.slug);
  ApiResponse.ok(res, result);
});

export default { listProjects, getProject, createProject, setStatus, listSubmissions, updateProject, deleteProject };
