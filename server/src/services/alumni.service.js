import ApiError from '../utils/ApiError.js';
import { Alumni } from '../models/Alumni.js';

export async function listAlumni({ batch, mentorship } = {}) {
  const filter = {};
  if (batch) filter.batch = batch;
  if (mentorship === 'true') filter.offersMentorship = true;
  return Alumni.find(filter).sort({ batch: -1, name: 1 });
}

export async function createAlumni(input) {
  return Alumni.create(input);
}

export async function updateAlumni(id, patch) {
  const alumni = await Alumni.findById(id);
  if (!alumni) throw ApiError.notFound('Alumni not found');
  for (const key of ['name', 'batch', 'company', 'position', 'linkedin', 'photo', 'bio', 'offersMentorship']) {
    if (patch[key] !== undefined) alumni[key] = patch[key];
  }
  await alumni.save();
  return alumni;
}

export async function deleteAlumni(id) {
  await Alumni.findByIdAndDelete(id);
  return { message: 'Alumni removed' };
}

export default { listAlumni, createAlumni, updateAlumni, deleteAlumni };
