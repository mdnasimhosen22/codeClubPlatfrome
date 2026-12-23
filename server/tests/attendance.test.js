import request from 'supertest';
import createApp from '../src/app.js';
import { startTestDb, stopTestDb, clearDb } from './helpers/db.js';
import { User } from '../src/models/User.js';
import { Event } from '../src/models/Event.js';
import { Attendance } from '../src/models/Attendance.js';
import { USER_STATUS } from '../src/utils/constants.js';
import { getAttendanceToken, verifyAttendanceToken } from '../src/services/attendance.service.js';

const app = createApp();

async function createUser(role, email) {
  const user = await User.create({
    name: email, email, studentId: `STU-${email}`, password: 'Password1', role,
    status: USER_STATUS.ACTIVE, emailVerifiedAt: new Date(), approvedAt: new Date(),
  });
  const res = await request(app).post('/api/v1/auth/login').send({ email, password: 'Password1' });
  return { user, token: res.body.data.accessToken };
}

async function createEvent() {
  const now = Date.now();
  return Event.create({ title: 'Att Event', slug: `att-${Date.now()}`, start: new Date(now - 3600000), end: new Date(now + 3600000), status: 'ongoing' });
}

beforeAll(async () => { await startTestDb(); });
afterAll(async () => { await stopTestDb(); });
beforeEach(async () => { await clearDb(); });

describe('Attendance (QR)', () => {
  test('rotating token is valid within its window', () => {
    const eventId = '507f1f77bcf86cd799439011';
    const { token } = getAttendanceToken(eventId);
    expect(verifyAttendanceToken(eventId, token)).toBe(true);
  });

  test('an old token is rejected', () => {
    const eventId = '507f1f77bcf86cd799439011';
    // Token from a window far in the past must not verify.
    expect(verifyAttendanceToken(eventId, 'stale-token')).toBe(false);
  });

  test('a member scans a valid token and attendance is recorded', async () => {
    const event = await createEvent();
    const { token: memberToken } = await createUser('member', 'att1@student.edu');
    const { token } = getAttendanceToken(String(event._id));

    const res = await request(app)
      .post('/api/v1/attendance/scan')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ eventId: event._id, token });
    expect(res.status).toBe(200);

    const count = await Attendance.countDocuments({ event: event._id });
    expect(count).toBe(1);
  });

  test('rejects an invalid token (expired)', async () => {
    const event = await createEvent();
    const { token: memberToken } = await createUser('member', 'att2@student.edu');

    const res = await request(app)
      .post('/api/v1/attendance/scan')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ eventId: event._id, token: 'invalid-token' });
    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/invalid|expired/i);
  });

  test('rejects reused attendance (scan twice)', async () => {
    const event = await createEvent();
    const { token: memberToken } = await createUser('member', 'att3@student.edu');
    const { token } = getAttendanceToken(String(event._id));

    await request(app).post('/api/v1/attendance/scan').set('Authorization', `Bearer ${memberToken}`).send({ eventId: event._id, token });
    const res = await request(app).post('/api/v1/attendance/scan').set('Authorization', `Bearer ${memberToken}`).send({ eventId: event._id, token });
    expect(res.status).toBe(409);
  });

  test('organiser can mark manual attendance', async () => {
    const event = await createEvent();
    const member = await createUser('member', 'att4@student.edu');
    const lead = await createUser('wing_lead', 'lead4@student.edu');

    const res = await request(app)
      .post(`/api/v1/attendance/${event._id}/mark`)
      .set('Authorization', `Bearer ${lead.token}`)
      .send({ userId: member.user._id });
    expect(res.status).toBe(201);

    const attendance = await Attendance.findOne({ event: event._id, user: member.user._id });
    expect(attendance.method).toBe('manual');
  });
});
