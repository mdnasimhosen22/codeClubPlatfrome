import request from 'supertest';
import createApp from '../src/app.js';
import { startTestDb, stopTestDb, clearDb } from './helpers/db.js';
import { User } from '../src/models/User.js';
import { Wing } from '../src/models/Wing.js';
import { USER_STATUS } from '../src/utils/constants.js';

const app = createApp();

async function createUser(role, email) {
  const user = await User.create({
    name: `${role} ${email}`,
    email,
    studentId: `STU-${role}-${Date.now()}`,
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

async function createWing(lead) {
  return Wing.create({
    name: 'Test Wing',
    slug: 'test-wing',
    tagline: 'test',
    leadId: lead?._id,
    enabledTabs: ['overview', 'events', 'members'],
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

describe('Wings', () => {
  test('lists wings publicly', async () => {
    await createWing();
    const res = await request(app).get('/api/v1/wings');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].memberCount).toBe(0);
  });

  test('gets a wing by slug', async () => {
    await createWing();
    const res = await request(app).get('/api/v1/wings/test-wing');
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Test Wing');
  });

  test('member can join a wing (pending request)', async () => {
    const { token } = await createUser('member', 'join@student.edu');
    await createWing();

    const res = await request(app)
      .post('/api/v1/wings/test-wing/join')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.message).toMatch(/submitted/i);
  });

  test('wing lead approves a join request', async () => {
    const { user: lead, token: leadToken } = await createUser('wing_lead', 'lead@student.edu');
    const { user: member } = await createUser('member', 'm2@student.edu');
    await createWing(lead);

    // member joins
    const { token: memberToken } = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'm2@student.edu', password: 'Password1' })
      .then((r) => ({ token: r.body.data.accessToken }));
    await request(app).post('/api/v1/wings/test-wing/join').set('Authorization', `Bearer ${memberToken}`);

    // lead sees the request
    const reqs = await request(app)
      .get('/api/v1/wings/test-wing/requests')
      .set('Authorization', `Bearer ${leadToken}`);
    expect(reqs.status).toBe(200);
    expect(reqs.body.data.length).toBe(1);

    // lead approves
    const res = await request(app)
      .patch('/api/v1/wings/test-wing/join')
      .set('Authorization', `Bearer ${leadToken}`)
      .send({ userId: member._id, decision: 'approve' });
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('approved');
  });

  test('a member cannot approve join requests (403)', async () => {
    const { token } = await createUser('member', 'm3@student.edu');
    await createWing();
    const res = await request(app)
      .patch('/api/v1/wings/test-wing/join')
      .set('Authorization', `Bearer ${token}`)
      .send({ userId: 'someid', decision: 'approve' });
    expect(res.status).toBe(403);
  });

  test('a member cannot create a wing (403)', async () => {
    const { token } = await createUser('member', 'm4@student.edu');
    const res = await request(app)
      .post('/api/v1/wings')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Hacked Wing', slug: 'hacked' });
    expect(res.status).toBe(403);
  });

  test('a wing lead cannot manage another wing (403)', async () => {
    const { user: lead1, token: lead1Token } = await createUser('wing_lead', 'lead1@student.edu');
    await createWing(lead1);
    // another wing owned by nobody
    await Wing.create({ name: 'Other Wing', slug: 'other-wing' });

    const res = await request(app)
      .patch('/api/v1/wings/other-wing')
      .set('Authorization', `Bearer ${lead1Token}`)
      .send({ tagline: 'stolen' });
    expect(res.status).toBe(403);
  });
});
