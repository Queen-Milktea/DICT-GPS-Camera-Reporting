import 'dotenv/config';
import mongoose from 'mongoose';
import { User } from '../src/models/User';
import { Project } from '../src/models/Project';
import { hashPassword } from '../src/services/auth.service';

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/dict_gps_camera_reporting');

  const project = await Project.findOneAndUpdate(
    { name: process.env.SEED_PROJECT_NAME || 'Default Project' },
    {
      name: process.env.SEED_PROJECT_NAME || 'Default Project',
      code: process.env.SEED_PROJECT_CODE || 'PRJ-001',
      description: 'Seeded default project',
      isActive: true,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const passwordHash = await hashPassword(process.env.SEED_EMPLOYEE_PASSWORD || 'Employee123!');
  await User.findOneAndUpdate(
    { email: (process.env.SEED_EMPLOYEE_EMAIL || 'employee@dict.local').toLowerCase() },
    {
      role: 'EMPLOYEE',
      fullName: process.env.SEED_EMPLOYEE_FULLNAME || 'Juan Dela Cruz',
      employeeNo: process.env.SEED_EMPLOYEE_NO || 'EMP-0001',
      email: (process.env.SEED_EMPLOYEE_EMAIL || 'employee@dict.local').toLowerCase(),
      passwordHash,
      assignedProjects: [project._id],
      isEmailVerified: true,
      emailVerificationCodeHash: undefined,
      emailVerificationCodeExpiresAt: undefined,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log('Employee + project seed complete');
  await mongoose.disconnect();
}

run().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});