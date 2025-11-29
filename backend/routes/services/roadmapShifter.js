const UserProgress = require('../models/UserProgress');
const mongoose = require('mongoose');

class RoadmapShifter {
  constructor() {
    this.isRunning = false;
  }

  async processAllUsers() {
    if (this.isRunning) {
      console.log('🔄 Roadmap shift already in progress, skipping...');
      return;
    }

    this.isRunning = true;
    console.log('🔄 Starting roadmap shift batch process...');

    try {
      const allProgress = await UserProgress.find({})
        .populate('pathProgress.pathId')
        .populate('careerSelection.careerId');

      let shiftedCount = 0;
      let processedCount = 0;

      for (const progress of allProgress) {
        try {
          const needsShift = progress.checkAndShiftRoadmap();
          
          if (needsShift) {
            // Recalculate overall progress after shifting
            progress.overallProgress = progress.calculateOverallProgress();
            await progress.save();
            shiftedCount++;
          }
          
          processedCount++;
          
          // Log progress every 50 users
          if (processedCount % 50 === 0) {
            console.log(`📊 Processed ${processedCount}/${allProgress.length} users...`);
          }
        } catch (userError) {
          console.error(`❌ Error processing user ${progress.userId}:`, userError.message);
          continue;
        }
      }

      console.log(`✅ Roadmap shift completed! Processed: ${processedCount}, Shifted: ${shiftedCount}`);
      
    } catch (error) {
      console.error('❌ Roadmap shift batch process failed:', error);
    } finally {
      this.isRunning = false;
    }
  }

  // Method to manually trigger shift
  async triggerShift() {
    console.log('🚀 Manually triggering roadmap shift...');
    await this.processAllUsers();
  }
}

// Create singleton instance
const roadmapShifter = new RoadmapShifter();

// Auto-run every 24 hours (86400000 ms)
const SHIFT_INTERVAL = 24 * 60 * 60 * 1000;
setInterval(() => {
  roadmapShifter.processAllUsers();
}, SHIFT_INTERVAL);

// Also run on startup with 5 minute delay
setTimeout(() => {
  roadmapShifter.processAllUsers();
}, 5 * 60 * 1000);

module.exports = roadmapShifter;