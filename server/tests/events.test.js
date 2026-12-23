import request from 'supertest';
import createApp from '../src/app.js';
import { startTestDb, stopTestDb, clearDb } from './helpers/db.js';
import { User } from '../src/models/User.js';
import { Event } from '../src/models/Event.js';
import { EventRegistration } from '../src/models/EventRegistration.js';
import { USER_STATUS } from '../src/utils/constants.js';

const app = createApp();

async function createUser(role, email) {
  const user = await User.create({
    name: email,
    email,
    studentId: `STU-${email}`,
    password: 'Password1',
    role,
    status: USER_STATUS.ACTIVE,
    emailVerifiedAt: new Date(),
    approvedAt: new Date(),
  });
  const res = await request(app)
    .post('/api/v1/auth/login')
    .send({ email, password: 'Password1' });
  return { user, token: res.body.data.accessToken };
}

async function createEvent(overrides = {}) {
  const now = Date.now();
  return Event.create({
    title: 'Test Event',
    slug: `event-${Date.now()}`,
    start: new Date(now + 86400000),
    end: new Date(now + 86400000 + 3600000),
    status: 'published',
    ...overrides,
  });
}

beforeAll(async () => {
  await startTestDb();
});

afterAll(async () => {
  await stopTestDb();
});

beforeEach(async () => {
  await clearDb();
});

describe('Event registration', () => {
  test('registers a member for an event', async () => {
    const event = await createEvent();
    const { token } = await createUser('member', 'e1@student.edu');

    const res = await request(app)
      .post(`/api/v1/events/${event.slug}/register`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('registered');
  });

  test('rejects duplicate registration (409)', async () => {
    const event = await createEvent();
    const { token } = await createUser('member', 'e2@student.edu');

    await request(app).post(`/api/v1/events/${event.slug}/register`).set('Authorization', `Bearer ${token}`);
    const res = await request(app).post(`/api/v1/events/${event.slug}/register`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(409);
  });

  test('moves over-capacity registrations to the waitlist', async () => {
    const event = await createEvent({ capacity: 1 });
    const a = await createUser('member', 'a@student.edu');
    const b = await createUser('member', 'b@student.edu');

    await request(app).post(`/api/v1/events/${event.slug}/register`).set('Authorization', `Bearer ${a.token}`);
    const resB = await request(app).post(`/api/v1/events/${event.slug}/register`).set('Authorization', `Bearer ${b.token}`);

    expect(resB.body.data.status).toBe('waitlist');
  });

  test('promotes the waitlist when a registered user cancels', async () => {
    const event = await createEvent({ capacity: 1 });
    const a = await createUser('member', 'a2@student.edu');
    const b = await createUser('member', 'b2@student.edu');

    await request(app).post(`/api/v1/events/${event.slug}/register`).set('Authorization', `Bearer ${a.token}`);
    await request(app).post(`/api/v1/events/${event.slug}/register`).set('Authorization', `Bearer ${b.token}`);

    // b is on the waitlist; a cancels → b promoted.
    const cancel = await request(app).post(`/api/v1/events/${event.slug}/cancel`).set('Authorization', `Bearer ${a.token}`);
    expect(cancel.status).toBe(200);

    const regs = await EventRegistration.find({ event: event._id, status: 'registered' }).populate('user', 'email');
    expect(regs.length).toBe(1);
    expect(regs[0].user.email).toBe('b2@student.edu');
  });

  test('enforces the registration deadline', async () => {
    const now = Date.now();
    const event = await createEvent({ registrationDeadline: new Date(now - 1000) });
    const { token } = await createUser('member', 'e3@student.edu');

    const res = await request(app).post(`/api/v1/events/${event.slug}/register`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/deadline/i);
  });

  test('requires auth to register (401)', async () => {
    const event = await createEvent();
    const res = await request(app).post(`/api/v1/events/${event.slug}/register`);
    expect(res.status).toBe(401);
  });
});
