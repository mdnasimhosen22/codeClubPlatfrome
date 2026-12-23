import request from 'supertest';
import createApp from '../src/app.js';
import { startTestDb, stopTestDb, clearDb } from './helpers/db.js';
import { User } from '../src/models/User.js';
import { Problem } from '../src/models/Problem.js';
import { Contest } from '../src/models/Contest.js';
import { PointLog } from '../src/models/PointLog.js';
import { USER_STATUS } from '../src/utils/constants.js';

const app = createApp();

async function createUser(role, email, studentId) {
  const user = await User.create({
    name: email,
    email,
    studentId,
    password: 'Password1',
    role,
    status: USER_STATUS.ACTIVE,
    emailVerifiedAt: new Date(),
    approvedAt: new Date(),
  });
  const res = await request(app).post('/api/v1/auth/login').send({ email, password: 'Password1' });
  return { user, token: res.body.data.accessToken };
}

async function createProblem(difficulty = 'easy') {
  return Problem.create({
    title: `Test ${difficulty} ${Date.now()}`,
    externalUrl: 'https://codeforces.com/problemset/problem/1/A',
    platform: 'Codeforces',
    difficulty,
    tags: ['test'],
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

describe('Points consistency', () => {
  test('solving a problem awards points and writes a PointLog', async () => {
    const problem = await createProblem('easy'); // easy = 1 point
    const { user, token } = await createUser('member', 'p1@student.edu', 'P1');

    const res = await request(app).post(`/api/v1/problems/${problem._id}/solve`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.pointsAwarded).toBe(1);

    const fresh = await User.findById(user._id);
    expect(fresh.totalPoints).toBe(1);

    const log = await PointLog.find({ user: user._id });
    expect(log.length).toBe(1);
    expect(log[0].points).toBe(1);
    expect(log[0].reason).toBe('problem_solve');
  });

  test('medium and hard problems award 3 and 5 points', async () => {
    const medium = await createProblem('medium');
    const hard = await createProblem('hard');
    const { user, token } = await createUser('member', 'p2@student.edu', 'P2');

    await request(app).post(`/api/v1/problems/${medium._id}/solve`).set('Authorization', `Bearer ${token}`);
    await request(app).post(`/api/v1/problems/${hard._id}/solve`).set('Authorization', `Bearer ${token}`);

    const fresh = await User.findById(user._id);
    expect(fresh.totalPoints).toBe(8); // 3 + 5
    expect(fresh.solveStats.medium).toBe(1);
    expect(fresh.solveStats.hard).toBe(1);
  });

  test('unmarking a solve writes a negative entry and restores balance', async () => {
    const problem = await createProblem('easy');
    const { user, token } = await createUser('member', 'p3@student.edu', 'P3');

    await request(app).post(`/api/v1/problems/${problem._id}/solve`).set('Authorization', `Bearer ${token}`);
    await request(app).delete(`/api/v1/problems/${problem._id}/solve`).set('Authorization', `Bearer ${token}`);

    const fresh = await User.findById(user._id);
    expect(fresh.totalPoints).toBe(0);

    const logs = await PointLog.find({ user: user._id });
    const sum = logs.reduce((acc, l) => acc + l.points, 0);
    expect(sum).toBe(0);
  });

  test('solving the same problem twice is rejected (no double points)', async () => {
    const problem = await createProblem('easy');
    const { user, token } = await createUser('member', 'p4@student.edu', 'P4');

    await request(app).post(`/api/v1/problems/${problem._id}/solve`).set('Authorization', `Bearer ${token}`);
    const res = await request(app).post(`/api/v1/problems/${problem._id}/solve`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(409);

    const fresh = await User.findById(user._id);
    expect(fresh.totalPoints).toBe(1);
  });

  test('contest results award rank points and reflect on the leaderboard', async () => {
    const contest = await Contest.create({
      title: 'Test Contest',
      slug: 'test-contest',
      start: new Date(Date.now() - 3600000),
      end: new Date(Date.now() + 3600000),
    });
    const a = await createUser('member', 'c1@student.edu', 'C1');
    const b = await createUser('member', 'c2@student.edu', 'C2');
    const { token } = await createUser('secretary', 'sec@student.edu', 'SEC');

    await request(app).post(`/api/v1/contests/${contest.slug}/results`)
      .set('Authorization', `Bearer ${token}`)
      .send({ entries: [{ studentId: 'C1', rank: 1, score: 100 }, { studentId: 'C2', rank: 2, score: 80 }] });

    const aFresh = await User.findOne({ studentId: 'C1' });
    const bFresh = await User.findOne({ studentId: 'C2' });
    expect(aFresh.totalPoints).toBe(20); // rank 1
    expect(bFresh.totalPoints).toBe(15); // rank 2

    // Leaderboard must be consistent with PointLog.
    const lb = await request(app).get('/api/v1/leaderboard');
    const rowA = lb.body.data.find((r) => r.id === String(a.user._id));
    expect(rowA.totalPoints).toBe(20);
  });

  test('participation awards 5 points when unranked', async () => {
    const contest = await Contest.create({
      title: 'C2',
      slug: 'c2',
      start: new Date(Date.now() - 3600000),
      end: new Date(Date.now() + 3600000),
    });
    await createUser('member', 'c3@student.edu', 'C3');
    const { token } = await createUser('secretary', 'sec2@student.edu', 'SEC2');

    await request(app).post(`/api/v1/contests/${contest.slug}/results`)
      .set('Authorization', `Bearer ${token}`)
      .send({ entries: [{ studentId: 'C3', rank: null, score: 0 }] });

    const fresh = await User.findOne({ studentId: 'C3' });
    expect(fresh.totalPoints).toBe(5);
  });
});
