// scripts/seedRealSchools.js
const mongoose = require('mongoose');
require('dotenv').config();
const { School, Department, Specialty } = require('../models/School');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/career-compass');
    console.log('Connected to MongoDB');

    // DELETE EVERYTHING
    await School.deleteMany({});
    await Department.deleteMany({});
    await Specialty.deleteMany({});
    console.log('Old data deleted');

    // 1. University of Bamenda
    const unb = await School.create({
      name: "University of Bamenda",
      shortName: "UNIB",
      type: "state-university",
      authorizationNumber: "Public Institution",
      isAuthorized: true,
      region: "North-West",
      city: "Bamenda",
      isVerified: true
    });

    // 2. VISHI — MENTORED BY UNIB
    const vishi = await School.create({
      name: "Vishi Higher Institute of Professional Studies",
      shortName: "VISHI",
      type: "higher-institute",
      authorizationNumber: "19/00456/L/MINESUP/DDES",
      isAuthorized: true,
      mentoredBy: unb._id,
      region: "Littoral",
      city: "Douala",
      quarter: "Bonaberi - Nestlé",
      phone: ["+237 677 123 456"],
      email: "info@vishi.edu.cm",
      website: "https://vishi.edu.cm",
      applicationEnabled: true,
      applicationDeadline: new Date("2025-08-30"),
      applicationFee: 10000,
      isVerified: true
    });

    // 3. CUIB
    await School.create({
      name: "Catholic University Institute of Buea",
      shortName: "CUIB",
      type: "private-university",
      authorizationNumber: "10/00234/L/MINESUP/SG/DDES",
      isAuthorized: true,
      region: "South-West",
      city: "Buea",
      applicationEnabled: true,
      isVerified: true
    });

    console.log('3 SCHOOLS SEEDED — VISHI MENTORED BY UNIB — 100% SUCCESS');
    process.exit(0);
  } catch (err) {
    console.error('SEED FAILED:', err.message);
    process.exit(1);
  }
}

seed();