import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

/**
 * Test database helper - spins up an in-memory MongoDB so API tests run without
 * a real Atlas/local instance. Call startTestDb()/stopTestDb() in beforeAll/afterAll.
 */
let mongo;

export async function startTestDb() {
  mongo = await MongoMemoryServer.create();
  mongoose.set('strictQuery', true);
  await mongoose.connect(mongo.getUri());
  return mongo.getUri();
}

export async function stopTestDb() {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
}

export async function clearDb() {
  const collections = await mongoose.connection.db.collections();
  await Promise.all(collections.map((c) => c.deleteMany({})));
}
