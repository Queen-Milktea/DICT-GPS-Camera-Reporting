require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  role: { type: String, enum: ['ADMIN', 'EMPLOYEE'], required: true },
  employeeNo: { type: String, unique: true, sparse: true },
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const User = mongoose.model('User', userSchema);

async function upsertUser({ role, employeeNo, fullName, email, password }) {
  const passwordHash = await bcrypt.hash(password, 12);
  await User.findOneAndUpdate(
    { email: email.toLowerCase() },
    { role, employeeNo, fullName, email: email.toLowerCase(), passwordHash },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);

  await upsertUser({
    role: 'ADMIN',
    employeeNo: undefined,
    fullName: process.env.SEED_ADMIN_FULLNAME || 'System Admin',
    email: process.env.SEED_ADMIN_EMAIL || 'admin@dict.local',
    password: process.env.SEED_ADMIN_PASSWORD || 'Admin123!',
  });

  if (process.env.SEED_EMPLOYEE_EMAIL) {
    await upsertUser({
      role: 'EMPLOYEE',
      employeeNo: process.env.SEED_EMPLOYEE_NO || 'EMP-0001',
      fullName: process.env.SEED_EMPLOYEE_FULLNAME || 'Juan Dela Cruz',
      email: process.env.SEED_EMPLOYEE_EMAIL,
      password: process.env.SEED_EMPLOYEE_PASSWORD || 'Employee123!',
    });
  }

  console.log('Seed complete');
  await mongoose.disconnect();
}

run().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});