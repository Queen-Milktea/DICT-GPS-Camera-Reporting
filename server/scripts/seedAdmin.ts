import 'dotenv/config';
import mongoose from 'mongoose';
import { User } from '../src/models/User';
import { hashPassword } from '../src/services/auth.service';

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/dict_gps_camera_reporting');

  const passwordHash = await hashPassword(process.env.SEED_ADMIN_PASSWORD || 'Admin123!');
  await User.findOneAndUpdate(
    { email: (process.env.SEED_ADMIN_EMAIL || 'admin@dict.local').toLowerCase() },
    {
      role: 'ADMIN',
      fullName: process.env.SEED_ADMIN_FULLNAME || 'System Admin',
      email: (process.env.SEED_ADMIN_EMAIL || 'admin@dict.local').toLowerCase(),
      passwordHash,
      employeeNo: undefined,
      isEmailVerified: true,
      emailVerificationCodeHash: undefined,
      emailVerificationCodeExpiresAt: undefined,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log('Admin seed complete');
  await mongoose.disconnect();
}

run().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});