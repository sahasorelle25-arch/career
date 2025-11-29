const mongoose = require('mongoose');
const WeeklyGoal = require('../models/WeeklyGoal');
const Path = require('../models/Path');
require('dotenv').config();

const check = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/career-compass');

        const weeklyCount = await WeeklyGoal.countDocuments();
        console.log('✅ Total WeeklyGoal records:', weeklyCount);

        const softwarePath = await Path.findOne({ name: 'Software Engineering' });
        console.log('✅ Software Engineering Path ID:', softwarePath?._id);

        if (softwarePath) {
            const weeklyGoals = await WeeklyGoal.find({ pathId: softwarePath._id }).select('week tasks');
            console.log('✅ Weekly Goals for Software Engineering:');
            weeklyGoals.forEach(wg => {
                console.log(`   Week ${wg.week}: ${wg.tasks?.length || 0} tasks`);
            });
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
};

check();
