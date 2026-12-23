import ApiError from '../utils/ApiError.js';
import { User } from '../models/User.js';
import { USER_STATUS } from '../utils/constants.js';
import { sendAccountApprovedEmail } from '../utils/email.js';
import { logActivity } from './activity.service.js';
import logger from '../utils/logger.js';

/**
 * Privacy-aware profile serialization. Email, phone and studentId are visible
 * only to the owner or to club officers (secretary+); otherwise honour the
 * user's per-field privacy toggles.
 */
function isOfficer(role) {
  return ['secretary', 'president', 'superadmin'].includes(role);
}

export function serializeUser(user, requester = null) {
  const self = requester && String(requester._id) === String(user._id);
  const officer = requester && isOfficer(requester.role);

  const privacy = user.privacy || {};

  const showEmail = self || officer || privacy.email === 'public';
  const showPhone = self || officer || privacy.phone === 'public';
  const showStudentId = self || officer || privacy.studentId === 'public';

  return {
    id: user._id,
    name: user.name,
    email: showEmail ? user.email : undefined,
    studentId: showStudentId ? user.studentId : undefined,
    batch: user.batch,
    session: user.session,
    phone: showPhone ? user.phone : undefined,
    role: user.role,
    status: user.status,
    avatar: user.avatar,
    bio: user.bio,
    skills: user.skills,
    links: user.links,
    otherLinks: user.otherLinks,
    privacy: self || officer ? privacy : undefined,
    totalPoints: user.totalPoints,
    solveStats: user.solveStats,
    currentStreak: user.currentStreak,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
  };
}

export async function getProfile(userId, requester) {
  const user = await User.findById(userId);
  if (!user || user.deletedAt) throw ApiError.notFound('User not found');
  return serializeUser(user, requester);
}

export async function updateProfile(userId, patch) {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');

  for (const key of ['name', 'bio', 'skills', 'batch', 'session', 'phone', 'links', 'privacy']) {
    if (patch[key] !== undefined) {
      if (key === 'links') user.links = { ...user.links, ...patch.links };
      else if (key === 'privacy') user.privacy = { ...user.privacy, ...patch.privacy };
      else user[key] = patch[key];
    }
  }
  await user.save();
  return serializeUser(user, user);
}

export async function approveUser(userId, approver) {
  const user = await User.findById(userId);
  if (!user || user.deletedAt) throw ApiError.notFound('User not found');
  // Admin approval also covers verification (verifies + approves in one step),
  // so a user stuck at pending_verification can be approved directly.
  if (user.status !== USER_STATUS.PENDING_APPROVAL && user.status !== USER_STATUS.PENDING_VERIFICATION) {
    throw ApiError.conflict('User is not pending approval');
  }

  user.status = USER_STATUS.ACTIVE;
  user.emailVerifiedAt = user.emailVerifiedAt || new Date();
  user.approvedAt = new Date();
  user.approvedBy = approver._id;
  await user.save();

  await logActivity({
    actor: approver,
    action: 'user.approve',
    entityType: 'user',
    entityId: user._id,
    description: `Approved member ${user.name} (${user.email})`,
    ip: undefined,
  });

  try {
    await sendAccountApprovedEmail(user.email, user.name);
  } catch (e) {
    logger.warn('Approval email failed to send', { email: user.email });
  }

  return serializeUser(user, approver);
}

export async function rejectUser(userId, approver, reason = '') {
  const user = await User.findById(userId);
  if (!user || user.deletedAt) throw ApiError.notFound('User not found');
  user.status = USER_STATUS.PENDING_VERIFICATION; // allow re-apply
  await user.save();

  await logActivity({
    actor: approver,
    action: 'user.reject',
    entityType: 'user',
    entityId: user._id,
    description: `Rejected member ${user.name} (${user.email})${reason ? ` - ${reason}` : ''}`,
    meta: { reason },
  });

  return serializeUser(user, approver);
}

export async function adminUpdateUser(userId, patch, actor) {
  const user = await User.findById(userId);
  if (!user || user.deletedAt) throw ApiError.notFound('User not found');

  // Identity fields (email, studentId) are NOT admin-editable — they are the
  // user's login identity and unique university ID. Only profile/role/status
  // fields are managed by admins.
  const allowed = ['name', 'batch', 'session', 'phone', 'role', 'status', 'bio', 'skills'];
  for (const key of allowed) {
    if (patch[key] !== undefined) user[key] = patch[key];
  }
  await user.save();

  await logActivity({
    actor,
    action: 'user.update',
    entityType: 'user',
    entityId: user._id,
    description: `Updated member ${user.name}`,
  });

  return serializeUser(user, actor);
}

export async function adminDeleteUser(userId, actor) {
  const user = await User.findById(userId);
  if (!user || user.deletedAt) throw ApiError.notFound('User not found');
  if (user.role === 'superadmin') throw ApiError.badRequest('Cannot delete the superadmin');

  await user.softDelete();

  await logActivity({
    actor,
    action: 'user.delete',
    entityType: 'user',
    entityId: user._id,
    description: `Deleted member ${user.name} (${user.email})`,
  });

  return { message: 'User deleted' };
}

export async function changeRole(userId, newRole, actor) {
  if (String(actor._id) === String(userId) && actor.role === 'superadmin') {
    throw ApiError.badRequest('Superadmin cannot change their own role');
  }
  const user = await User.findById(userId);
  if (!user || user.deletedAt) throw ApiError.notFound('User not found');

  const oldRole = user.role;
  user.role = newRole;
  await user.save();

  await logActivity({
    actor,
    action: 'user.change_role',
    entityType: 'user',
    entityId: user._id,
    description: `Changed role of ${user.name} from ${oldRole} to ${newRole}`,
    meta: { oldRole, newRole },
  });

  return serializeUser(user, actor);
}

export async function listUsers({ page, limit, q, role, status }) {
  const filter = { deletedAt: null };
  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { email: { $regex: q, $options: 'i' } },
      { studentId: { $regex: q, $options: 'i' } },
    ];
  }
  if (role) filter.role = role;
  if (status === 'pending') filter.status = { $in: ['pending_verification', 'pending_approval'] };
  else if (status) filter.status = status;

  const [total, users] = await Promise.all([
    User.countDocuments(filter),
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
  ]);

  return { users, total };
}

export default {
  serializeUser,
  getProfile,
  updateProfile,
  approveUser,
  rejectUser,
  changeRole,
  listUsers,
};
