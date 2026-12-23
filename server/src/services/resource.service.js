import ApiError from '../utils/ApiError.js';
import { Resource } from '../models/Resource.js';
import { Roadmap } from '../models/Roadmap.js';

function slugify(str) {
  return String(str).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

// ---- Resources ----
export async function listResources({ page = 1, limit = 20, wing, type, level, q } = {}) {
  const filter = { deletedAt: null };
  if (wing) filter.wing = wing;
  if (type) filter.type = type;
  if (level) filter.level = level;
  if (q) filter.$text = { $search: q };

  const [total, resources] = await Promise.all([
    Resource.countDocuments(filter),
    Resource.find(filter).populate('wing', 'name slug').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
  ]);
  return { resources, total };
}

export async function createResource(input, actor) {
  return Resource.create({ ...input, createdBy: actor._id });
}

export async function updateResource(id, patch) {
  const r = await Resource.findById(id);
  if (!r || r.deletedAt) throw ApiError.notFound('Resource not found');
  const allowed = ['title', 'type', 'url', 'file', 'wing', 'level', 'tags'];
  for (const key of allowed) {
    if (patch[key] !== undefined) r[key] = patch[key];
  }
  await r.save();
  return r;
}

export async function deleteResource(id) {
  const r = await Resource.findById(id);
  if (!r) throw ApiError.notFound('Resource not found');
  r.deletedAt = new Date();
  await r.save();
  return { message: 'Resource deleted' };
}

// ---- Roadmaps ----
export async function listRoadmaps({ wing } = {}) {
  const filter = { deletedAt: null };
  if (wing) filter.wing = wing;
  return Roadmap.find(filter).populate('wing', 'name slug').populate('steps.resources', 'title type url').sort({ createdAt: -1 });
}

export async function createRoadmap(input, actor) {
  const slug = input.slug || slugify(input.title);
  return Roadmap.create({ ...input, slug, createdBy: actor._id });
}

export default { listResources, createResource, deleteResource, listRoadmaps, createRoadmap };
