import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import Admin from '../src/models/Admin.js';
import { env } from '../src/config.js';

if (!env.MONGODB_URI || !env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
  console.error('Set MONGODB_URI, ADMIN_EMAIL, and ADMIN_PASSWORD in your local .env before creating an admin.');
  process.exit(1);
}

await mongoose.connect(env.MONGODB_URI);
const email = env.ADMIN_EMAIL.toLowerCase();
const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 12);
await Admin.findOneAndUpdate({ email }, { email, passwordHash, active: true }, { upsert: true, new: true, runValidators: true });
console.info(`Admin account ready for ${email}`);
await mongoose.disconnect();
