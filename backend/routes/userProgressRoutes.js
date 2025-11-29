// backend/routes/userProgressRoutes.js
const express = require('express');
const router = express.Router();
const UserProgress = require('../models/UserProgress');
const WeeklyGoal = require('../models/WeeklyGoal');
const { auth } = require('../middleware/auth');

/* =====================================================
   GET USER CURRENT ROADMAP
===================================================== */
router.get('/roadmap/current', auth, async (req, res) => {
  try {
    console.log(`🔄 Fetching roadmap for user: ${req.user.id}`);

    const userProgress = await UserProgress.findOne({ userId: req.user.id })
      .populate('pathProgress.pathId')
      .populate('careerSelection.careerId');

    console.log(`📊 UserProgress found:`, {
      exists: !!userProgress,
      pathCount: userProgress?.pathProgress?.length || 0
    });

    if (!userProgress || !userProgress.pathProgress.length) {
      console.log('⚠️ No active paths found');
      return res.json({ success: true, roadmap: [], message: 'No active learning paths' });
    }

    console.log(`✅ Building roadmap for ${userProgress.pathProgress.length} paths`);

    const roadmap = await Promise.all(
      userProgress.pathProgress.map(async (path, index) => {
        console.log(`📍 Path ${index}: ${path.pathId?.name}, Week ${path.currentWeek}`);

        const currentWeekData = await userProgress.getCurrentWeekData(index);
        console.log(`   ├─ Week data loaded: ${currentWeekData ? '✅' : '❌'}`);

        let nextWeekData = null;
        if (currentWeekData?.weeklyGoal && !path.isCompleted) {
          const nextWeekNum = path.currentWeek + 1;
          const year = Math.floor((nextWeekNum - 1) / 52) + 1;
          const weekInYear = ((nextWeekNum - 1) % 52) + 1;
          const month = Math.floor((weekInYear - 1) / 4) + 1;
          const week = ((weekInYear - 1) % 4) + 1;

          const nextGoal = await WeeklyGoal.findOne({
            pathId: path.pathId._id,
            year,
            month,
            week
          });

          if (nextGoal) {
            nextWeekData = { weeklyGoal: nextGoal, weekNumber: nextWeekNum };
            console.log(`   └─ Next week goal found: ✅`);
          }
        }

        return {
          pathId: path.pathId._id,
          pathName: path.pathId.name,
          currentWeek: currentWeekData,
          nextWeek: nextWeekData,
          progress: {
            percentage: Math.round(((path.currentWeek - 1) / (path.duration * 52)) * 100),
            completedWeeks: path.completedWeeks.length,
            totalWeeks: path.duration * 52,
            currentWeekNumber: path.currentWeek
          },
          enrollmentDate: path.enrollmentDate,
          duration: path.duration
        };
      })
    );

    console.log(`✅ Roadmap built: ${roadmap.length} paths returned`);
    res.json({ success: true, roadmap });
  } catch (error) {
    console.error('❌ Roadmap fetch error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/* =====================================================
   WEEKLY STATUS - NOW WORKS 100%
===================================================== */
router.get('/weekly-status/:pathIndex', auth, async (req, res) => {
  try {
    const pathIndex = parseInt(req.params.pathIndex);
    const userProgress = await UserProgress.findOne({ userId: req.user.id });

    if (!userProgress || !userProgress.pathProgress[pathIndex]) {
      return res.status(404).json({ success: false, message: 'Path not found' });
    }

    const path = userProgress.pathProgress[pathIndex];
    const weekNumber = path.currentWeek;

    // Correct 52-week math
    const year = Math.floor((weekNumber - 1) / 52) + 1;
    const weekInYear = ((weekNumber - 1) % 52) + 1;
    const month = Math.floor((weekInYear - 1) / 4) + 1;
    const weekInMonth = ((weekInYear - 1) % 4) + 1;

    const weeklyGoal = await WeeklyGoal.findOne({
      pathId: path.pathId,
      year,
      month,
      week: weekInMonth
    });

    // Provide both array of completed task IDs and numeric count for frontend
    const completedArray = Array.isArray(path.weeklyStatus.tasksCompleted)
      ? path.weeklyStatus.tasksCompleted.map(item => {
        // items may be objects { taskId, completedAt } or plain ids
        if (!item) return null;
        if (typeof item === 'string') return item;
        if (item.taskId) return item.taskId.toString();
        if (item._id) return item._id.toString();
        return null;
      }).filter(Boolean)
      : [];

    const tasksCompletedCount = completedArray.length || (typeof path.weeklyStatus.tasksCompleted === 'number' ? path.weeklyStatus.tasksCompleted : 0);
    const totalTasks = weeklyGoal ? weeklyGoal.tasks.length : 0;
    const isCompleted = tasksCompletedCount >= totalTasks;
    const now = new Date();
    const due = new Date(path.currentWeekDueDate);
    const isOverdue = due < now && !isCompleted;
    const daysRemaining = Math.max(0, Math.ceil((due - now) / (1000 * 60 * 60 * 24)));

    res.json({
      success: true,
      weeklyStatus: {
        weekNumber,
        dueDate: path.currentWeekDueDate,
        isOverdue,
        daysRemaining,
        isCompleted,
        // array of completed task ids (strings)
        tasksCompleted: completedArray,
        // numeric count (backwards-compatible)
        tasksCompletedCount,
        totalTasks,
        shiftDays: path.roadmapShiftDays || 0,
        weeklyGoal: weeklyGoal || null
      }
    });
  } catch (error) {
    console.error('Weekly status error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/* =====================================================
   COMPLETE TASK
===================================================== */
router.post('/complete-task', auth, async (req, res) => {
  try {
    const { pathIndex, taskId } = req.body;
    const userProgress = await UserProgress.findOne({ userId: req.user.id });
    if (!userProgress) return res.status(404).json({ success: false });

    await userProgress.markTaskComplete(pathIndex, taskId);
    await userProgress.save();

    res.json({ success: true, message: 'Task completed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/* =====================================================
   SELECT PATHS - ALREADY FIXED
===================================================== */
router.post('/select-paths', auth, async (req, res) => {
  try {
    console.log('🔄 SELECT PATHS → User ID:', req.user.id);

    const { careerId, pathIds, durations } = req.body;
    console.log('   ├─ Career ID:', careerId);
    console.log('   ├─ Path IDs:', pathIds);
    console.log('   └─ Durations:', durations);

    if (!pathIds || pathIds.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one path must be selected' });
    }

    let userProgress = await UserProgress.findOne({ userId: req.user.id });
    console.log('   ├─ UserProgress exists:', !!userProgress);

    if (!userProgress) {
      console.log('   ├─ Creating new UserProgress...');
      userProgress = new UserProgress({
        userId: req.user.id,
        careerSelection: { careerId, selectedAt: new Date() },
        pathProgress: []
      });
    } else {
      userProgress.careerSelection = { careerId, selectedAt: new Date() };
    }

    if (userProgress.pathProgress.length + pathIds.length > 2) {
      return res.status(400).json({ success: false, message: 'Maximum of 2 active paths allowed' });
    }

    for (let i = 0; i < pathIds.length; i++) {
      const startDate = new Date();
      const dueDate = new Date(startDate);
      dueDate.setDate(dueDate.getDate() + 7);

      userProgress.pathProgress.push({
        pathId: pathIds[i],
        duration: durations?.[i] || 1,
        enrollmentDate: startDate,
        startDate,
        currentWeek: 1,
        currentWeekDueDate: dueDate,
        weeklyStatus: { isCompleted: false, tasksCompleted: [], completedAt: null },
        completedWeeks: [],
        roadmapShiftDays: 0,
        isCompleted: false
      });
      console.log(`   ├─ Path ${i + 1} added to progress`);
    }

    await userProgress.save();
    console.log(`✅ UserProgress saved with ${userProgress.pathProgress.length} paths`);

    res.json({ success: true, message: 'Paths selected successfully', progress: userProgress });
  } catch (error) {
    console.error('❌ Select paths error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

module.exports = router;