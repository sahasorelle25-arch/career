const express = require('express');
const User = require('../models/User');
const UserProgress = require('../models/UserProgress');
const Career = require('../models/Career');
const Path = require('../models/Path');
const router = express.Router();

// Middleware to get user progress
const getUserProgress = async (req, res, next) => {
  try {
    const userProgress = await UserProgress.findOne({ userId: req.user.id })
      .populate('careerSelection.careerId')
      .populate('pathProgress.pathId');
    
    if (!userProgress) {
      // Create user progress if it doesn't exist
      const newProgress = new UserProgress({
        userId: req.user.id
      });
      await newProgress.save();
      req.userProgress = newProgress;
    } else {
      req.userProgress = userProgress;
    }
    
    next();
  } catch (error) {
    console.error('Get user progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user progress'
    });
  }
};

// @desc    Get user progress
// @route   GET /api/users/progress
// @access  Private
router.get('/progress', getUserProgress, async (req, res) => {
  try {
    // Apply dynamic shifting if needed
    const needsShift = req.userProgress.checkAndShiftRoadmap();
    if (needsShift) {
      await req.userProgress.save();
    }
    
    // Calculate overall progress
    req.userProgress.overallProgress = req.userProgress.calculateOverallProgress();
    await req.userProgress.save();
    
    res.json({
      success: true,
      progress: req.userProgress
    });
    
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user progress'
    });
  }
});

// @desc    Select career and paths (Vision: CHOOSE phase)
// @route   POST /api/users/select-paths
// @access  Private
router.post('/select-paths', getUserProgress, async (req, res) => {
  try {
    const { careerId, pathIds, durations } = req.body;
    
    // Validation (Vision: Max 2 paths)
    if (!careerId || !pathIds || !Array.isArray(pathIds) || pathIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Career ID and at least one path ID are required'
      });
    }
    
    if (pathIds.length > 2) {
      return res.status(400).json({
        success: false,
        message: 'You can select maximum 2 paths'
      });
    }
    
    // Verify career exists
    const career = await Career.findById(careerId);
    if (!career) {
      return res.status(404).json({
        success: false,
        message: 'Career not found'
      });
    }
    
    // Verify paths exist and belong to the career
    const paths = await Path.find({ 
      _id: { $in: pathIds },
      careerId: careerId 
    });
    
    if (paths.length !== pathIds.length) {
      return res.status(400).json({
        success: false,
        message: 'Some paths not found or do not belong to the selected career'
      });
    }
    
    // Set career selection
    req.userProgress.careerSelection = {
      careerId: careerId,
      selectedAt: new Date()
    };
    
    // Clear existing path progress and set new paths
    req.userProgress.pathProgress = pathIds.map((pathId, index) => {
      const path = paths.find(p => p._id.toString() === pathId);
      const duration = durations && durations[index] ? durations[index] : 1;
      
      // Validate duration is available for this path
      if (!path.availableDurations.includes(duration)) {
        throw new Error(`Duration ${duration} years not available for path ${path.name}`);
      }
      
      const startDate = new Date();
      const dueDate = new Date(startDate);
      dueDate.setDate(dueDate.getDate() + 7); // Week 1 due in 7 days
      
      return {
        pathId: pathId,
        duration: duration,
        enrollmentDate: new Date(),
        startDate: startDate,
        currentWeek: 1,
        currentWeekDueDate: dueDate,
        completedTasks: [],
        completedWeeks: [],
        roadmapShiftDays: 0,
        isCompleted: false
      };
    });
    
    // Reset overall progress and statistics
    req.userProgress.overallProgress = 0;
    req.userProgress.statistics = {
      totalTasksCompleted: 0,
      totalWeeksCompleted: 0,
      currentStreak: 0,
      lastActiveDate: new Date()
    };
    
    await req.userProgress.save();
    
    // Populate the response
    const populatedProgress = await UserProgress.findById(req.userProgress._id)
      .populate('careerSelection.careerId')
      .populate('pathProgress.pathId');
    
    res.json({
      success: true,
      message: 'Career and paths selected successfully!',
      progress: populatedProgress
    });
    
  } catch (error) {
    console.error('Select paths error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error selecting paths'
    });
  }
});

// @desc    Complete a task (Vision: Weekly progress)
// @route   POST /api/users/complete-task
// @access  Private
router.post('/complete-task', getUserProgress, async (req, res) => {
  try {
    const { pathIndex, taskId } = req.body;
    
    if (pathIndex === undefined || !taskId) {
      return res.status(400).json({
        success: false,
        message: 'Path index and task ID are required'
      });
    }
    
    const pathProgress = req.userProgress.pathProgress[pathIndex];
    if (!pathProgress || pathProgress.isCompleted) {
      return res.status(404).json({
        success: false,
        message: 'Active path progress not found'
      });
    }
    
    // Use the new completeTask method
    const completionResult = await req.userProgress.completeTask(pathIndex, taskId);
    
    if (completionResult.alreadyCompleted) {
      return res.json({
        success: true,
        message: 'Task already completed',
        alreadyCompleted: true
      });
    }
    
    // Check if all tasks in current week are completed
    const currentWeekData = await req.userProgress.getCurrentWeekData(pathIndex);
    const allTasksCompleted = currentWeekData && 
      currentWeekData.completedTasks >= currentWeekData.totalTasks;
    
    let weekCompletion = null;
    
    if (allTasksCompleted) {
      // Complete the current week
      weekCompletion = await req.userProgress.completeCurrentWeek(pathIndex);
      console.log(`✅ Week ${weekCompletion.weekNumber} completed for path ${pathProgress.pathId.name}`);
    }
    
    // Update overall progress
    req.userProgress.overallProgress = req.userProgress.calculateOverallProgress();
    await req.userProgress.save();
    
    res.json({
      success: true,
      message: allTasksCompleted ? 'Week completed! Next week unlocked.' : 'Task completed!',
      weekCompleted: allTasksCompleted,
      weekCompletion: weekCompletion,
      progress: {
        overall: req.userProgress.overallProgress,
        tasksCompleted: req.userProgress.statistics.totalTasksCompleted,
        weeksCompleted: req.userProgress.statistics.totalWeeksCompleted,
        currentStreak: req.userProgress.statistics.currentStreak,
        currentWeek: currentWeekData
      }
    });
    
  } catch (error) {
    console.error('Complete task error:', error);
    res.status(500).json({
      success: false,
      message: 'Error completing task: ' + error.message
    });
  }
});

// @desc    Get current week roadmap (Vision: Weekly-locked view)
// @route   GET /api/users/current-roadmap
// @access  Private
router.get('/current-roadmap', getUserProgress, async (req, res) => {
  try {
    const roadmap = [];
    
    for (let i = 0; i < req.userProgress.pathProgress.length; i++) {
      const pathProgress = req.userProgress.pathProgress[i];
      const currentWeekData = await req.userProgress.getCurrentWeekData(i);
      
      if (currentWeekData) {
        // Get next week preview (if not completed)
        let nextWeekData = null;
        if (!pathProgress.isCompleted) {
          const nextWeekGoal = await req.userProgress.getCurrentWeekTasks(i); // This gets current week, but we need next
          // For simplicity, we'll just indicate next week exists
          nextWeekData = {
            exists: true,
            unlocksAfter: currentWeekData.dueDate
          };
        }
        
        roadmap.push({
          pathIndex: i,
          pathName: pathProgress.pathId.name,
          pathDescription: pathProgress.pathId.description,
          currentWeek: currentWeekData,
          nextWeek: nextWeekData,
          progress: {
            completedWeeks: pathProgress.completedWeeks.length,
            totalWeeks: pathProgress.duration * 48,
            percentage: Math.round((pathProgress.currentWeek - 1) / (pathProgress.duration * 48) * 100)
          },
          isCompleted: pathProgress.isCompleted,
          isOverdue: currentWeekData.isOverdue
        });
      }
    }
    
    res.json({
      success: true,
      roadmap: roadmap,
      overallProgress: req.userProgress.overallProgress
    });
    
  } catch (error) {
    console.error('Get roadmap error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching current roadmap: ' + error.message
    });
  }
});

module.exports = router;