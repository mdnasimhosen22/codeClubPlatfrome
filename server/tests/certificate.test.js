import request from 'supertest';
import createApp from '../src/app.js';
import { startTestDb, stopTestDb, clearDb } from './helpers/db.js';
import { User } from '../src/models/User.js';
import { Certificate } from '../src/models/Certificate.js';
import { USER_STATUS } from '../src/utils/constants.js';
import { generateCertificatePdf } from '../src/services/certificate.service.js';

const app = createApp();

async function createUser(role, email) {
  const user = await User.create({
    name: 'Cert User', email, studentId: `STU-${email}`, password: 'Password1', role,
    status: USER_STATUS.ACTIVE, emailVerifiedAt: new Date(), approvedAt: new Date(),
  });
  const res = await request(app).post('/api/v1/auth/login').send({ email, password: 'Password1' });
  return { user, token: res.body.data.accessToken };
}

beforeAll(async () => { await startTestDb(); });
afterAll(async () => { await stopTestDb(); });
beforeEach(async () => { await clearDb(); });

describe('Certificates', () => {
  test('issues a certificate with a unique CC id', async () => {
    const member = await createUser('member', 'cert1@student.edu');
    const sec = await createUser('secretary', 'certsec@student.edu');

    const res = await request(app)
      .post('/api/v1/certificates')
      .set('Authorization', `Bearer ${sec.token}`)
      .send({ userId: member.user._id, type: 'participation' });

    expect(res.status).toBe(201);
    expect(res.body.data.certId).toMatch(/^CC-\d{4}-\d{6}$/);
  });

  test('verifies a valid certificate', async () => {
    const member = await createUser('member', 'cert2@student.edu');
    const sec = await createUser('secretary', 'sec2@student.edu');

    const issued = await request(app)
      .post('/api/v1/certificates')
      .set('Authorization', `Bearer ${sec.token}`)
      .send({ userId: member.user._id });

    const res = await request(app).get(`/api/v1/certificates/verify/${issued.body.data.certId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('valid');
    expect(res.body.data.name).toBe('Cert User');
  });

  test('returns not found for an unknown certificate', async () => {
    const res = await request(app).get('/api/v1/certificates/verify/CC-2099-999999');
    expect(res.status).toBe(404);
  });

  test('revokes a certificate and verify reflects revoked', async () => {
    const member = await createUser('member', 'cert3@student.edu');
    const sec = await createUser('secretary', 'sec3@student.edu');

    const issued = await request(app)
      .post('/api/v1/certificates')
      .set('Authorization', `Bearer ${sec.token}`)
      .send({ userId: member.user._id });

    await request(app).post(`/api/v1/certificates/${issued.body.data.certId}/revoke`).set('Authorization', `Bearer ${sec.token}`);

    const res = await request(app).get(`/api/v1/certificates/verify/${issued.body.data.certId}`);
    expect(res.body.data.status).toBe('revoked');
  });

  test('generates a PDF on demand', async () => {
    const member = await createUser('member', 'cert4@student.edu');
    const sec = await createUser('secretary', 'sec4@student.edu');

    const issued = await request(app)
      .post('/api/v1/certificates')
      .set('Authorization', `Bearer ${sec.token}`)
      .send({ userId: member.user._id });

    const pdf = await generateCertificatePdf(issued.body.data.certId);
    expect(pdf).toBeInstanceOf(Buffer);
    expect(pdf.length).toBeGreaterThan(1000);
    // PDF magic bytes.
    expect(pdf.slice(0, 4).toString()).toBe('%PDF');
  });

  test('a member cannot issue certificates (403)', async () => {
    const member = await createUser('member', 'cert5@student.edu');
    const res = await request(app)
      .post('/api/v1/certificates')
      .set('Authorization', `Bearer ${member.token}`)
      .send({ userId: member.user._id });
    expect(res.status).toBe(403);
  });
});
