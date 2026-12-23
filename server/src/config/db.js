import mongoose from 'mongoose';
import env from './env.js';
import logger from '../utils/logger.js';

/**
 * Connect to MongoDB using Mongoose.
 * In test mode we allow an external URI to be injected (mongodb-memory-server)
 * via process.env.MONGODB_URI before this module is imported.
 */
export async function connectDB(uri) {
  const connectionUri = uri || env.mongoUri;
  mongoose.set('strictQuery', true);
  await mongoose.connect(connectionUri, {
    autoIndex: env.isProd === false, // build indexes automatically outside prod
  });
  logger.info(`MongoDB connected: ${connectionUri.replace(/\/\/[^@]*@/, '//***@')}`);
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
}

export default mongoose;
