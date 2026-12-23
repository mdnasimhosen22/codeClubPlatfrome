import crypto from 'crypto';
import ApiError from '../utils/ApiError.js';
import env from '../config/env.js';
import { Attendance } from '../models/Attendance.js';
import { Event } from '../models/Event.js';
import { User } from '../models/User.js';
import { EventRegistration } from '../models/EventRegistration.js';

const WINDOW_SECONDS = 30;

/**
 * Stateless rotating QR token (TOTP-style). A new token is valid every
 * WINDOW_SECONDS; the scan endpoint accepts the current and previous window
 * (≤60s tolerance) and rejects anything older or reused.
 */
function tokenFor(eventId, window) {
  return crypto
    .createHmac('sha256', env.jwt.accessSecret)
    .update(`${eventId}:${window}`)
    .digest('hex')
    .slice(0, 10);
}

export function getAttendanceToken(eventId) {
  const window = Math.floor(Date.now() / 1000 / WINDOW_SECONDS);
  return { token: tokenFor(eventId, window), expiresIn: WINDOW_SECONDS };
}

export function verifyAttendanceToken(eventId, token) {
  const now = Math.floor(Date.now() / 1000 / WINDOW_SECONDS);
  for (let w = now; w >= now - 1; w--) {
    if (tokenFor(eventId, w) === token) return true;
  }
  return false;
}

/** Organiser: manual attendance marking. */
export async function markAttendance(eventId, userId, actor, method = 'manual') {
  const event = await Event.findById(eventId);
  if (!event || event.deletedAt) throw ApiError.notFound('Event not found');

  const existing = await Attendance.findOne({ event: eventId, user: userId });
  if (existing) throw ApiError.conflict('Attendance already recorded');

  return Attendance.create({ event: eventId, user: userId, method, markedBy: actor._id });
}

/** Member: scan a rotating QR token. */
export async function scanAttendance(eventId, user, token) {
  const event = await Event.findById(eventId);
  if (!event || event.deletedAt) throw ApiError.notFound('Event not found');

  if (!verifyAttendanceToken(eventId, token)) {
    throw ApiError.badRequest('Invalid or expired QR token');
  }

  const existing = await Attendance.findOne({ event: eventId, user: user._id });
  if (existing) throw ApiError.conflict('Attendance already recorded');

  await Attendance.create({ event: eventId, user: user._id, method: 'qr' });

  // Mark the registration as attended.
  await EventRegistration.updateOne({ event: eventId, user: user._id }, { attended: true });

  return { message: 'Attendance recorded' };
}

export async function listEventAttendance(eventId, { page = 1, limit = 20 } = {}) {
  const filter = { event: eventId };
  const [total, rows] = await Promise.all([
    Attendance.countDocuments(filter),
    Attendance.find(filter).populate('user', 'name email studentId').sort({ attendedAt: 1 }).skip((page - 1) * limit).limit(limit),
  ]);
  return { rows, total };
}

export async function listUserAttendance(userId) {
  return Attendance.find({ user: userId }).populate('event', 'title slug start').sort({ attendedAt: -1 });
}

export async function getAttendanceRate(eventId) {
  const [present, registered] = await Promise.all([
    Attendance.countDocuments({ event: eventId }),
    EventRegistration.countDocuments({ event: eventId, status: 'registered' }),
  ]);
  return { present, registered, rate: registered ? Math.round((present / registered) * 100) : 0 };
}

export default {
  getAttendanceToken,
  verifyAttendanceToken,
  markAttendance,
  scanAttendance,
  listEventAttendance,
  listUserAttendance,
  getAttendanceRate,
};
