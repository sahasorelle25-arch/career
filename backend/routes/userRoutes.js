const express = require('express');
const User = require('../models/User');
const UserProgress = require('../models/UserProgress');
const Career = require('../models/Career');
const Path = require('../models/Path');
const { auth } = require('../middleware/auth');

const router = express.Router();

/* =========================
   GET USER PROGRESS (Updated)
========================= */
const getUserProgress = async (req, res) => {
  try {
    console.log('🔄 Fetching user progress for:', req.user.id);

    let userProgress = await UserProgress.findOne({ userId: req.user.id })
      .populate('pathProgress.pathId')
      .populate('careerSelection.careerId');

    if (!userProgress) {
      console.log('📝 Creating new user progress record...');

      userProgress = new UserProgress({
        userId: req.user.id,
        pathProgress: [],
        statistics: {
          totalTasksCompleted: 0,
          totalWeeksCompleted: 0,
          currentStreak: 0,
          lastActiveDate: new Date()
        }
      });

      await userProgress.save({ validateBeforeSave: false });

      // Re-populate after save
      userProgress = await UserProgress.findOne({ userId: req.user.id })
        .populate('pathProgress.pathId')
        .populate('careerSelection.careerId');
    }

    console.log('✅ User progress loaded successfully');

    res.json({
      success: true,
      progress: userProgress,
      message: 'User progress fetched successfully'
    });

  } catch (error) {
    console.error('❌ Get user progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user progress',
      error: error.message
    });
  }
};

/* =========================
   QUIZ DATA (AI PERSONALISATION)
========================= */
router.post('/quiz-data', auth, async (req, res) => {
  try {
    const { quizData } = req.body;

    await User.findByIdAndUpdate(req.user.userId, {
      $set: {
        quizData,
        quizCompletedAt: new Date()
      }
    });

    res.json({
      success: true,
      message: 'Quiz data saved successfully'
    });
  } catch (error) {
    console.error('Error saving quiz data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save quiz data'
    });
  }
});

/* =========================
   SELECT PATHS
========================= */
router.post('/select-paths', auth, async (req, res) => {
  try {
    const { careerId, pathIds, durations } = req.body;

    if (!careerId || !Array.isArray(pathIds) || pathIds.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid selection' });
    }

    if (pathIds.length > 2) {
      return res.status(400).json({
        success: false,
        message: 'Maximum of 2 paths allowed'
      });
    }

    const career = await Career.findById(careerId);
    if (!career) return res.status(404).json({ success: false, message: 'Career not found' });

    const paths = await Path.find({ _id: { $in: pathIds }, careerId });

    let userProgress = await UserProgress.findOne({ userId: req.user.id });
    if (!userProgress) {
      userProgress = new UserProgress({ userId: req.user.id });
    }

    userProgress.careerSelection = { careerId, selectedAt: new Date() };

    userProgress.pathProgress = pathIds.map((id, i) => ({
      pathId: id,
      duration: durations?.[i] || 1,
      enrollmentDate: new Date(),
      startDate: new Date(),
      currentWeek: 1,
      currentWeekDueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      completedWeeks: [],
      roadmapShiftDays: 0,
      isCompleted: false
    }));

    await userProgress.save();

    res.json({
      success: true,
      message: 'Paths selected successfully'
    });

  } catch (error) {
    console.error('❌ Select paths error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/* =========================
   ROUTES
========================= */
router.get('/progress', auth, getUserProgress);

module.exports = router;
