import ApiError from '../utils/ApiError.js';
import { Event } from '../models/Event.js';
import { EventRegistration } from '../models/EventRegistration.js';
import { logActivity } from './activity.service.js';
import { isWingManager } from './wing.service.js';
import { Wing } from '../models/Wing.js';

function slugify(str) {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function assertCanManageEvent(event, user) {
  const isClubOfficer = ['secretary', 'president', 'superadmin'].includes(user.role);
  if (isClubOfficer) return;
  if (event.wing) {
    const wing = await Wing.findById(event.wing);
    if (wing && isWingManager(user, wing)) return;
  }
  throw ApiError.forbidden('You do not have permission to manage this event');
}

export async function listEvents({ page = 1, limit = 20, wing, type, status, upcoming } = {}) {
  const filter = { deletedAt: null };
  if (wing) filter.wing = wing;
  if (type) filter.type = type;
  if (status) filter.status = status;
  if (upcoming === 'true') filter.start = { $gte: new Date() };

  const [total, events] = await Promise.all([
    Event.countDocuments(filter),
    Event.find(filter)
      .populate('wing', 'name slug')
      .sort({ start: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
  ]);

  return { events, total };
}

export async function getEventBySlug(slug) {
  const event = await Event.findOne({ slug, deletedAt: null }).populate('wing', 'name slug');
  if (!event) throw ApiError.notFound('Event not found');

  const [registeredCount, waitlistCount] = await Promise.all([
    EventRegistration.countDocuments({ event: event._id, status: 'registered' }),
    EventRegistration.countDocuments({ event: event._id, status: 'waitlist' }),
  ]);

  return { event, registeredCount, waitlistCount };
}

export async function createEvent(input, actor) {
  if (input.wing) {
    const wing = await Wing.findById(input.wing);
    if (!wing) throw ApiError.badRequest('Wing not found');
    if (actor.role === 'wing_lead' && !isWingManager(actor, wing)) {
      throw ApiError.forbidden('Wing leads can only create events for their own wing');
    }
  }

  const slug = input.slug || slugify(input.title);
  const event = await Event.create({ ...input, slug, createdBy: actor._id });

  await logActivity({
    actor,
    action: 'event.create',
    entityType: 'event',
    entityId: event._id,
    description: `Created event ${event.title}`,
  });

  return event;
}

export async function updateEvent(slug, patch, actor) {
  const event = await Event.findOne({ slug, deletedAt: null });
  if (!event) throw ApiError.notFound('Event not found');
  await assertCanManageEvent(event, actor);

  const allowed = ['title', 'type', 'description', 'banner', 'start', 'end', 'venue', 'onlineLink', 'speakers', 'wing', 'capacity', 'registrationDeadline', 'status'];
  for (const key of allowed) {
    if (patch[key] !== undefined) event[key] = patch[key];
  }
  await event.save();

  await logActivity({
    actor,
    action: 'event.update',
    entityType: 'event',
    entityId: event._id,
    description: `Updated event ${event.title}`,
  });

  return event;
}

export async function softDeleteEvent(slug, actor) {
  const event = await Event.findOne({ slug, deletedAt: null });
  if (!event) throw ApiError.notFound('Event not found');
  await assertCanManageEvent(event, actor);

  event.deletedAt = new Date();
  await event.save();

  await logActivity({
    actor,
    action: 'event.delete',
    entityType: 'event',
    entityId: event._id,
    description: `Deleted event ${event.title}`,
  });

  return { message: 'Event deleted' };
}

/**
 * Register a member for an event. Enforces one registration per user, the
 * registration deadline and capacity; over-capacity goes to the waitlist.
 */
export async function registerForEvent(slug, user) {
  const event = await Event.findOne({ slug, deletedAt: null });
  if (!event) throw ApiError.notFound('Event not found');
  if (event.status !== 'published' && event.status !== 'ongoing') {
    throw ApiError.badRequest('Registration is not open for this event');
  }
  if (event.registrationDeadline && new Date() > event.registrationDeadline) {
    throw ApiError.badRequest('Registration deadline has passed');
  }

  const existing = await EventRegistration.findOne({ event: event._id, user: user._id });
  if (existing && existing.status === 'registered') {
    throw ApiError.conflict('You are already registered for this event');
  }
  if (existing && existing.status === 'waitlist') {
    throw ApiError.conflict('You are already on the waitlist for this event');
  }

  const registeredCount = await EventRegistration.countDocuments({ event: event._id, status: 'registered' });
  const status = event.capacity && event.capacity > 0 && registeredCount >= event.capacity ? 'waitlist' : 'registered';

  let registration;
  if (existing) {
    // previously cancelled → re-register
    existing.status = status;
    existing.registeredAt = new Date();
    existing.cancelledAt = null;
    registration = await existing.save();
  } else {
    registration = await EventRegistration.create({ event: event._id, user: user._id, status });
  }

  return {
    registration,
    status,
    message: status === 'waitlist' ? 'Event is full - you have been added to the waitlist' : 'Registered successfully',
  };
}

/**
 * Cancel a registration. If the user was registered, promote the oldest
 * waitlist entry automatically.
 */
export async function cancelRegistration(slug, user) {
  const event = await Event.findOne({ slug, deletedAt: null });
  if (!event) throw ApiError.notFound('Event not found');

  const registration = await EventRegistration.findOne({ event: event._id, user: user._id });
  if (!registration || registration.status === 'cancelled') {
    throw ApiError.badRequest('You are not registered for this event');
  }

  const wasRegistered = registration.status === 'registered';
  registration.status = 'cancelled';
  registration.cancelledAt = new Date();
  await registration.save();

  let promoted = null;
  if (wasRegistered) {
    const next = await EventRegistration.findOne({ event: event._id, status: 'waitlist' }).sort({ registeredAt: 1 });
    if (next) {
      next.status = 'registered';
      next.promotedAt = new Date();
      await next.save();
      promoted = next.user;
    }
  }

  return { message: 'Registration cancelled', promoted };
}

export async function listRegistrations(slug, { page = 1, limit = 20, status } = {}) {
  const event = await Event.findOne({ slug, deletedAt: null });
  if (!event) throw ApiError.notFound('Event not found');

  const filter = { event: event._id };
  if (status) filter.status = status;

  const [total, registrations] = await Promise.all([
    EventRegistration.countDocuments(filter),
    EventRegistration.find(filter)
      .populate('user', 'name email studentId avatar')
      .sort({ registeredAt: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
  ]);

  return { registrations, total };
}

export async function exportRegistrations(slug) {
  const event = await Event.findOne({ slug, deletedAt: null });
  if (!event) throw ApiError.notFound('Event not found');

  const registrations = await EventRegistration.find({ event: event._id, status: 'registered' })
    .populate('user', 'name email studentId batch')
    .sort({ registeredAt: 1 });

  return registrations.map((r) => ({
    name: r.user?.name || '',
    email: r.user?.email || '',
    studentId: r.user?.studentId || '',
    batch: r.user?.batch || '',
    status: r.status,
    registeredAt: r.registeredAt,
  }));
}

export default {
  listEvents,
  getEventBySlug,
  createEvent,
  updateEvent,
  softDeleteEvent,
  registerForEvent,
  cancelRegistration,
  listRegistrations,
  exportRegistrations,
};
