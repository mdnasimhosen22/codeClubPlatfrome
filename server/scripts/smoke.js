// Temporary end-to-end smoke test: boots the real Express server (with
// node-cron jobs) against an in-memory MongoDB and exercises key endpoints.
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDB, disconnectDB } from '../src/config/db.js';
import createApp from '../src/app.js';
import { startJobs } from '../src/jobs/index.js';

const mongo = await MongoMemoryServer.create();
await connectDB(mongo.getUri());

const app = createApp();
const server = app.listen(0, async () => {
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}/api/v1`;

  try {
    const health = await fetch(`${base}/health`).then((r) => r.json());
    console.log('HEALTH:', JSON.stringify(health));

    const reg = await fetch(`${base}/auth/register`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Smoke Test',
        email: 'smoke@student.edu',
        studentId: 'STU-SMOKE',
        password: 'Password1',
      }),
    });
    const regBody = await reg.json();
    console.log('REGISTER status:', reg.status, 'success:', regBody.success);

    const bad = await fetch(`${base}/nope`);
    console.log('404 status:', bad.status, 'code:', (await bad.json()).error.code);
  } finally {
    server.close();
    await disconnectDB();
    await mongo.stop();
  }
});
