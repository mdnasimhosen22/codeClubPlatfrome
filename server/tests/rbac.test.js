import request from 'supertest';
import createApp from '../src/app.js';
import { startTestDb, stopTestDb, clearDb } from './helpers/db.js';
import { User } from '../src/models/User.js';
import { USER_STATUS } from '../src/utils/constants.js';

/**
 * RBAC tests: verify a member cannot reach admin routes and an anonymous
 * request cannot reach protected routes. Wing-level scoping is covered in the
 * wings phase.
 */
const app = createApp();

async function loginAs(role) {
  const user = await User.create({
    name: `${role} User`,
    email: `${role}@student.edu`,
    studentId: `STU-${role}`,
    password: 'Password1',
    role,
    status: USER_STATUS.ACTIVE,
    emailVerifiedAt: new Date(),
    approvedAt: new Date(),
  });
  const res = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: `${role}@student.edu`, password: 'Password1' });
  return { user, token: res.body.data.accessToken };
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

describe('RBAC', () => {
  test('unauthenticated request is rejected (401)', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
  });

  test('member cannot access admin stats (403)', async () => {
    const { token } = await loginAs('member');
    const res = await request(app).get('/api/v1/admin/stats').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  test('member cannot list users (403)', async () => {
    const { token } = await loginAs('member');
    const res = await request(app).get('/api/v1/users').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  test('secretary can list users (200)', async () => {
    const { token } = await loginAs('secretary');
    const res = await request(app).get('/api/v1/users').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });

  test('president can access admin stats (200)', async () => {
    const { token } = await loginAs('president');
    const res = await request(app).get('/api/v1/admin/stats').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.members).toBeGreaterThanOrEqual(0);
  });

  test('member cannot change another user role (403)', async () => {
    const { token } = await loginAs('member');
    const res = await request(app)
      .patch('/api/v1/users/someid/role')
      .set('Authorization', `Bearer ${token}`)
      .send({ role: 'secretary' });
    expect(res.status).toBe(403);
  });

  test('invalid token is rejected (401)', async () => {
    const res = await request(app).get('/api/v1/auth/me').set('Authorization', 'Bearer invalid');
    expect(res.status).toBe(401);
  });
});
