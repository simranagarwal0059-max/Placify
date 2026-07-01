/**
 * Upsert demo/test users without wiping the database.
 * Run: npm run seed:users
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/user.model');
const Profile = require('../models/profile.model');

const TEST_USERS = [
  { name: 'Demo Student', email: 'demo21@yopmail.com', password: '123456', role: 'student', extra: { enrollmentNumber: 'CS2021001', batchYear: 2025 } },
  { name: 'Rahul Sharma', email: 'rahul.alumni@campus.edu', password: 'alumni1234', role: 'alumni', extra: { enrollmentNumber: 'CS2018001', batchYear: 2018, universityEmail: 'rahul@campus.edu' } },
  { name: 'Dr. Anil Kumar', email: 'faculty@campus.edu', password: 'faculty123', role: 'faculty' },
  { name: 'Placement Officer', email: 'placement@campus.edu', password: 'placement1', role: 'placement' },
  { name: 'Campus Admin', email: 'admin@campus.edu', password: 'admin12345', role: 'admin' },
];

const upsertUsers = async () => {
  await connectDB();

  for (const account of TEST_USERS) {
    const hashed = await bcrypt.hash(account.password, 12);
    const status = account.role === 'alumni' ? 'verified' : 'active';

    const user = await User.findOneAndUpdate(
      { email: account.email.toLowerCase() },
      {
        name: account.name,
        email: account.email.toLowerCase(),
        password: hashed,
        role: account.role,
        isEmailVerified: true,
        status,
        verificationToken: undefined,
        ...account.extra,
      },
      { upsert: true, new: true },
    );

    const profileExists = await Profile.findOne({ user: user._id });
    if (!profileExists) {
      const profile = await Profile.create({ user: user._id, role: user.role });
      user.profile = profile._id;
      await user.save();
    }

    console.log(`✓ ${account.email} (${account.role})`);
  }

  console.log('\nAll test users ready. Login with the passwords above.');
  await mongoose.connection.close();
  process.exit(0);
};

upsertUsers().catch((err) => {
  console.error(err);
  process.exit(1);
});
