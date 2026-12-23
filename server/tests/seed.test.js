import request from 'supertest';
import createApp from '../src/app.js';
import { startTestDb, stopTestDb, clearDb } from './helpers/db.js';
import seed from '../src/seed/seed.js';
import env from '../src/config/env.js';
import { User } from '../src/models/User.js';
import { Wing } from '../src/models/Wing.js';
import { WingMembership } from '../src/models/WingMembership.js';

/**
 * Seed script integration test: verifies the seed produces a superadmin,
 * 6 wings and 20 sample members, and that the seeded admin can log in.
 */
const app = createApp();

beforeAll(async () => {
  await startTestDb();
});

afterAll(async () => {
  await stopTestDb();
});

beforeEach(async () => {
  await clearDb();
});

describe('Seed', () => {
  test('creates superadmin, 6 wings and 20 members', async () => {
    await seed({});

    const admin = await User.findOne({ role: 'superadmin' });
    expect(admin).toBeTruthy();
    expect(admin.email).toBe(env.seed.adminEmail);

    const wings = await Wing.find({});
    expect(wings.length).toBe(6);

    const members = await User.countDocuments({ role: 'member' });
    expect(members).toBe(20);

    // Each wing has a lead assigned.
    const wingsWithLead = await Wing.countDocuments({ leadId: { $ne: null } });
    expect(wingsWithLead).toBe(6);

    // Some memberships exist.
    const memberships = await WingMembership.countDocuments();
    expect(memberships).toBeGreaterThan(0);
  });

  test('seeded admin can log in', async () => {
    await seed({});
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: env.seed.adminEmail, password: env.seed.adminPassword });
    expect(res.status).toBe(200);
    expect(res.body.data.user.role).toBe('superadmin');
  });

  test('seed is idempotent (running twice does not duplicate)', async () => {
    await seed({});
    await seed({});
    expect(await User.countDocuments({ role: 'superadmin' })).toBe(1);
    expect(await Wing.countDocuments({})).toBe(6);
    expect(await User.countDocuments({ role: 'member' })).toBe(20);
  });
});
