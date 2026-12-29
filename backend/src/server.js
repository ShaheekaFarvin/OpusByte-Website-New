import mongoose from 'mongoose';
import app from './app.js';
import { env } from './config.js';

if (env.MONGODB_URI) {
  mongoose.connection.on('connected', () => { app.locals.dbReady = true; console.info('MongoDB connected'); });
  mongoose.connection.on('disconnected', () => { app.locals.dbReady = false; console.warn('MongoDB disconnected'); });
  mongoose.connection.on('error', error => console.error('MongoDB connection error:', error.message));
  try {
    await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  } catch (error) {
    console.error('Initial MongoDB connection failed; API will keep running without a database:', error.message);
  }
} else {
  console.warn('MONGODB_URI is not set; API starts in unconfigured development mode.');
}

const server = app.listen(env.PORT, '0.0.0.0', () => console.info(`OpusByte API listening on ${env.PORT}`));

async function shutdown(signal) {
  console.info(`${signal} received; shutting down`);
  server.close(async () => {
    await mongoose.disconnect();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));