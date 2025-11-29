const mongoose = require('mongoose');
require('dotenv').config();

// ✅ CORRECT PATH (from scripts folder to models folder)
const User = require('../models/User');

const seedAdmin = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');

    await mongoose.connect(
      process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/career-compass'
    );

    console.log('✅ MongoDB Connected');

    // 🧹 Remove existing admin if already seeded
    await User.deleteOne({ email: 'admin@careercompass.com' });

    // ✅ Create fresh admin
    const adminUser = new User({
      email: 'admin@careercompass.com',
      password: 'admin123',
      profile: {
        firstName: 'System',
        lastName: 'Administrator'
      },
      role: 'admin',
      emailVerified: true
    });

    await adminUser.save();

    console.log('\n✅ ADMIN SEEDED SUCCESSFULLY');
    console.log('============================');
    console.log('Email    : admin@careercompass.com');
    console.log('Password : admin123');
    console.log('Role     : admin');

    await mongoose.connection.close();
    console.log('\n📋 MongoDB connection closed');

  } catch (error) {
    console.error('❌ Admin seeding error:', error);
    process.exit(1);
  }
};

seedAdmin();
