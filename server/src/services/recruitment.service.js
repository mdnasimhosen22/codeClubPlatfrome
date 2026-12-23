import ApiError from '../utils/ApiError.js';
import { RecruitmentDrive } from '../models/RecruitmentDrive.js';
import { Application } from '../models/Application.js';
import { WingMembership } from '../models/WingMembership.js';
import { User } from '../models/User.js';

export async function listDrives() {
  return RecruitmentDrive.find({ isActive: true }).sort({ opensAt: -1 });
}

export async function createDrive(input, actor) {
  return RecruitmentDrive.create({ ...input, createdBy: actor._id });
}

export async function apply(driveId, input, user) {
  const drive = await RecruitmentDrive.findById(driveId);
  if (!drive || !drive.isActive) throw ApiError.notFound('Recruitment drive not found');
  const now = new Date();
  if (now < drive.opensAt || now > drive.closesAt) throw ApiError.badRequest('Applications are not open');

  const existing = await Application.findOne({ drive: driveId, user: user._id });
  if (existing) throw ApiError.conflict('You have already applied');

  return Application.create({ drive: driveId, user: user._id, ...input });
}

export async function listApplications(driveId, { status } = {}) {
  const filter = { drive: driveId };
  if (status) filter.status = status;
  return Application.find(filter).populate('user', 'name email studentId').populate('firstChoice secondChoice', 'name').sort({ createdAt: 1 });
}

export async function setApplicationStatus(id, status, { interviewTime, notes } = {}, actor) {
  const app = await Application.findById(id);
  if (!app) throw ApiError.notFound('Application not found');
  app.status = status;
  if (interviewTime) app.interviewTime = interviewTime;
  if (notes !== undefined) app.notes = notes;
  await app.save();

  // Accepting an application can auto-approve the account and add to the wing.
  if (status === 'accepted') {
    await User.updateOne({ _id: app.user, status: 'pending_approval' }, { status: 'active', approvedAt: new Date() });
    if (app.firstChoice) {
      await WingMembership.updateOne(
        { wing: app.firstChoice, user: app.user },
        { $set: { status: 'approved', decidedAt: new Date(), decidedBy: actor._id } },
        { upsert: true },
      );
    }
  }

  return app;
}

export default { listDrives, createDrive, apply, listApplications, setApplicationStatus };
