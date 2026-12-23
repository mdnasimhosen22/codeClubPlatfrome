import ApiError from '../utils/ApiError.js';
import { CommitteeMember } from '../models/CommitteeMember.js';

export async function listCommittee({ year, type } = {}) {
  const filter = {};
  if (year) filter.year = Number(year);
  if (type) filter.type = type;
  return CommitteeMember.find(filter).sort({ year: -1, order: 1, name: 1 });
}

export async function listYears() {
  const years = await CommitteeMember.distinct('year');
  return years.sort((a, b) => b - a);
}

export async function createMember(input, actor) {
  return CommitteeMember.create(input);
}

export async function updateMember(id, patch) {
  const member = await CommitteeMember.findById(id);
  if (!member) throw ApiError.notFound('Committee member not found');
  for (const key of ['name', 'position', 'type', 'wing', 'photo', 'links', 'bio', 'year', 'order']) {
    if (patch[key] !== undefined) member[key] = patch[key];
  }
  await member.save();
  return member;
}

export async function deleteMember(id) {
  const member = await CommitteeMember.findById(id);
  if (!member) throw ApiError.notFound('Committee member not found');
  await member.deleteOne();
  return { message: 'Committee member deleted' };
}

export default { listCommittee, listYears, createMember, updateMember, deleteMember };
