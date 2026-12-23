import ApiError from '../utils/ApiError.js';
import { Project } from '../models/Project.js';

function slugify(str) {
  return String(str).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

/**
 * Project workflow:
 * - kind 'task'       (leader defines "what to build", includes SRS)
 * - kind 'submission' (member submits their work, linked to a task)
 */
export async function listProjects({ page = 1, limit = 20, wing, tech, year, featured, status, kind } = {}) {
  const filter = { deletedAt: null };
  if (wing) filter.wing = wing;
  if (tech) filter.techStack = tech;
  if (year) filter.year = Number(year);
  if (featured === 'true') filter.featured = true;
  if (status) filter.status = status;
  if (kind) filter.kind = kind;

  const [total, projects] = await Promise.all([
    Project.countDocuments(filter),
    Project.find(filter)
      .populate('wing', 'name slug')
      .populate('createdBy', 'name avatar')
      .populate('submittedBy', 'name avatar')
      .populate('taskRef', 'title')
      .sort({ featured: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
  ]);
  return { projects, total };
}

export async function getProject(slug) {
  const project = await Project.findOne({ slug, deletedAt: null })
    .populate('wing', 'name slug')
    .populate('createdBy', 'name avatar')
    .populate('submittedBy', 'name avatar')
    .populate('taskRef', 'title');
  if (!project) throw ApiError.notFound('Project not found');
  return project;
}

/**
 * Leader/office defines a project task (with SRS). Published immediately.
 */
export async function createTask(input, actor) {
  const slug = input.slug || slugify(input.title);
  return Project.create({
    ...input,
    slug,
    kind: 'task',
    createdBy: actor._id,
    status: input.status || 'approved',
  });
}

/**
 * Member submits their work for a task (or a standalone project).
 */
export async function submitProject(input, user) {
  const canPublish = ['moderator', 'wing_lead', 'secretary', 'president', 'superadmin'].includes(user.role);
  const slug = input.slug || slugify(input.title);

  if (input.taskRef) {
    const task = await Project.findById(input.taskRef);
    if (!task || task.deletedAt) throw ApiError.notFound('Project task not found');
  }

  return Project.create({
    ...input,
    slug,
    kind: 'submission',
    createdBy: user._id,
    submittedBy: user._id,
    status: canPublish && input.status ? input.status : 'pending',
  });
}

/** Submissions for a specific task. */
export async function listTaskSubmissions(taskId) {
  const task = await Project.findById(taskId);
  if (!task) throw ApiError.notFound('Project not found');
  return Project.find({ taskRef: taskId, deletedAt: null })
    .populate('submittedBy', 'name avatar email')
    .sort({ createdAt: -1 });
}

export async function setProjectStatus(slug, status, { rejectReason, featured }, actor) {
  const project = await Project.findOne({ slug, deletedAt: null });
  if (!project) throw ApiError.notFound('Project not found');
  project.status = status;
  if (status === 'rejected') project.rejectReason = rejectReason || '';
  if (featured !== undefined) project.featured = featured;
  await project.save();
  return project;
}

export async function updateProject(slug, patch) {
  const project = await Project.findOne({ slug, deletedAt: null });
  if (!project) throw ApiError.notFound('Project not found');
  const allowed = ['title', 'description', 'techStack', 'github', 'liveUrl', 'screenshots', 'teamMembers', 'wing', 'featured', 'status', 'srs'];
  for (const key of allowed) {
    if (patch[key] !== undefined) project[key] = patch[key];
  }
  await project.save();
  return project;
}

export async function deleteProject(slug) {
  const project = await Project.findOne({ slug, deletedAt: null });
  if (!project) throw ApiError.notFound('Project not found');
  project.deletedAt = new Date();
  await project.save();
  return { message: 'Project deleted' };
}

export default { listProjects, getProject, createTask, submitProject, listTaskSubmissions, setProjectStatus, updateProject, deleteProject };
