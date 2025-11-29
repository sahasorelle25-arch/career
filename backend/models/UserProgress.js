const mongoose = require('mongoose');

const userProgressSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },

  careerSelection: {
    careerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Career'
    },
    selectedAt: {
      type: Date,
      default: Date.now
    }
  },

  pathProgress: [{
    pathId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Path',
      required: true
    },
    duration: {
      type: Number,
      required: true,
      enum: [1, 2, 3]
    },
    enrollmentDate: {
      type: Date,
      default: Date.now
    },
    startDate: {
      type: Date,
      default: Date.now
    },

    // Weekly Progress System
    currentWeek: {
      type: Number,
      default: 1
    },
    currentWeekDueDate: {
      type: Date,
      default: function () {
        const dueDate = new Date(this.startDate);
        dueDate.setDate(dueDate.getDate() + 7);
        return dueDate;
      }
    },

    // Track weekly completion status
    weeklyStatus: {
      isCompleted: {
        type: Boolean,
        default: false
      },
      completedAt: Date,
      tasksCompleted: [{
        taskId: mongoose.Schema.Types.ObjectId,
        completedAt: Date
      }]
    },

    completedWeeks: [{
      weekNumber: Number,
      completedAt: Date,
      tasksCompleted: Number,
      totalTasks: Number,
      earlyCompletion: Boolean
    }],

    // Enhanced shifting system
    roadmapShiftDays: {
      type: Number,
      default: 0
    },
    lastShiftDate: Date,

    isCompleted: {
      type: Boolean,
      default: false
    },
    completedAt: Date
  }],

  overallProgress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },

  statistics: {
    totalTasksCompleted: {
      type: Number,
      default: 0
    },
    totalWeeksCompleted: {
      type: Number,
      default: 0
    },
    currentStreak: {
      type: Number,
      default: 0
    },
    lastActiveDate: {
      type: Date,
      default: Date.now
    }
  },

  // Enhanced analytics for investor demo
  analytics: {
    jobReadinessScore: {
      type: Number,
      default: 0
    },
    consistencyScore: {
      type: Number,
      default: 0
    },
    learningVelocity: {
      type: Number,
      default: 0
    },
    averageWeeklyCompletion: {
      type: Number,
      default: 0
    },
    predictedCompletionDate: Date,
    lastCalculated: {
      type: Date,
      default: Date.now
    }
  },

  // Weekly validation tracking
  weeklyValidation: [{
    pathIndex: Number,
    weekNumber: Number,
    validatedAt: Date,
    status: {
      type: String,
      enum: ['completed', 'shifted', 'pending'],
      default: 'pending'
    },
    shiftDays: {
      type: Number,
      default: 0
    }
  }],

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// ================= ROBUST PRE-SAVE HOOK =================
userProgressSchema.pre('save', function (next) {
  console.log('🔄 UserProgress pre-save hook triggered');

  try {
    // Update timestamp
    this.updatedAt = new Date();

    // Only calculate if we have data
    if (this.pathProgress && this.pathProgress.length > 0) {
      this.overallProgress = this.calculateOverallProgress();
      this.calculateAnalytics();
      console.log('✅ Pre-save calculations completed');
    } else {
      console.log('ℹ️ No path progress data, skipping calculations');
      this.overallProgress = 0;
      this.analytics.jobReadinessScore = 0;
      this.analytics.consistencyScore = 0;
      this.analytics.learningVelocity = 0;
      this.analytics.averageWeeklyCompletion = 0;
    }
  } catch (error) {
    console.error('❌ Error in pre-save hook calculations:', error);
    // Set safe defaults on error
    this.overallProgress = this.overallProgress || 0;
    this.analytics = this.analytics || {
      jobReadinessScore: 0,
      consistencyScore: 0,
      learningVelocity: 0,
      averageWeeklyCompletion: 0,
      predictedCompletionDate: null,
      lastCalculated: new Date()
    };
  }

  // ✅ CRITICAL FIX: Always call next()
  if (typeof next === 'function') {
    next();
  } else {
    console.log('ℹ️ Pre-save hook completed (next not available)');
  }
});

// ================= PROPER PROGRESS CALCULATION =================
userProgressSchema.methods.calculateOverallProgress = function () {
  try {
    if (!this.pathProgress || this.pathProgress.length === 0) {
      return 0;
    }

    let totalProgress = 0;
    let validPaths = 0;

    this.pathProgress.forEach(path => {
      if (path.isCompleted) {
        totalProgress += 100;
        validPaths++;
      } else if (path.duration && path.currentWeek) {
        // Proper calculation based on actual progress
        const totalWeeks = path.duration * 52;
        const weeksCompleted = path.completedWeeks ? path.completedWeeks.length : 0;
        const currentWeekProgress = path.weeklyStatus.isCompleted ? 1 : 0;

        const totalCompletedWeeks = weeksCompleted + currentWeekProgress;
        const progress = Math.min((totalCompletedWeeks / totalWeeks) * 100, 100);

        totalProgress += progress;
        validPaths++;
      }
    });

    return validPaths > 0 ? Math.round(totalProgress / validPaths) : 0;
  } catch (error) {
    console.error('❌ Error in calculateOverallProgress:', error);
    return this.overallProgress || 0; // Return existing value on error
  }
};

// ================= PROPER ANALYTICS CALCULATION =================
userProgressSchema.methods.calculateAnalytics = function () {
  try {
    if (!this.pathProgress || this.pathProgress.length === 0) {
      this.analytics.jobReadinessScore = 0;
      this.analytics.consistencyScore = 0;
      this.analytics.learningVelocity = 0;
      this.analytics.averageWeeklyCompletion = 0;
      this.analytics.predictedCompletionDate = null;
      this.analytics.lastCalculated = new Date();
      return;
    }

    const now = new Date();

    // Job readiness based on actual progress with bonus for consistency
    this.analytics.jobReadinessScore = Math.min(this.overallProgress + (this.statistics.currentStreak || 0), 100);

    // Consistency based on streak and completion rate
    const streakBonus = Math.min((this.statistics.currentStreak || 0) * 3, 30);
    this.analytics.consistencyScore = Math.min(this.overallProgress + streakBonus, 100);

    // Learning velocity (weeks per month)
    const weeksSinceStart = Math.max(1, (now - this.createdAt) / (7 * 24 * 60 * 60 * 1000));
    this.analytics.learningVelocity = Math.round((this.statistics.totalWeeksCompleted / weeksSinceStart) * 10) / 10;

    // Average weekly completion based on actual task completion
    const totalPossibleTasks = this.statistics.totalWeeksCompleted * 5; // Assume 5 tasks per week
    this.analytics.averageWeeklyCompletion = totalPossibleTasks > 0 ?
      Math.round((this.statistics.totalTasksCompleted / totalPossibleTasks) * 100) : 0;

    // Predict completion date if we're making progress
    if (this.analytics.learningVelocity > 0 && this.overallProgress > 0) {
      const remainingProgress = 100 - this.overallProgress;
      const weeksToComplete = remainingProgress / (this.analytics.learningVelocity * 4); // Convert to weeks
      this.analytics.predictedCompletionDate = new Date(now.getTime() + (weeksToComplete * 7 * 24 * 60 * 60 * 1000));
    } else {
      this.analytics.predictedCompletionDate = null;
    }

    this.analytics.lastCalculated = new Date();

  } catch (error) {
    console.error('❌ Error in calculateAnalytics:', error);
    // Maintain existing values on error
    this.analytics.jobReadinessScore = this.analytics.jobReadinessScore || 0;
    this.analytics.consistencyScore = this.analytics.consistencyScore || 0;
    this.analytics.learningVelocity = this.analytics.learningVelocity || 0;
    this.analytics.averageWeeklyCompletion = this.analytics.averageWeeklyCompletion || 0;
    this.analytics.predictedCompletionDate = this.analytics.predictedCompletionDate || null;
    this.analytics.lastCalculated = new Date();
  }
};

// ================= PROPER WEEKLY GOAL FETCHING =================
userProgressSchema.methods.getCurrentWeekTasks = async function (pathIndex = 0) {
  try {
    const path = this.pathProgress[pathIndex];
    if (!path || !path.pathId) {
      console.log('❌ No path or pathId found');
      return null;
    }

    const WeeklyGoal = require('./WeeklyGoal');

    console.log(`🔍 Fetching weekly goals for path: ${path.pathId}, week: ${path.currentWeek}`);

    // Proper calculation for year, month, week using 52-week years
    const year = Math.floor((path.currentWeek - 1) / 52) + 1;
    const weekInYear = ((path.currentWeek - 1) % 52) + 1;
    const month = Math.floor((weekInYear - 1) / 4) + 1;
    const week = ((weekInYear - 1) % 4) + 1;

    const weekGoal = await WeeklyGoal.findOne({
      pathId: path.pathId,
      year: year,
      month: month,
      week: week
    });

    if (weekGoal) {
      console.log(`✅ Found weekly goal: Year ${year}, Month ${month}, Week ${week}`);
    } else {
      console.log(`❌ No weekly goal found for Year ${year}, Month ${month}, Week ${week}`);
    }

    return weekGoal;
  } catch (error) {
    console.error('❌ Error in getCurrentWeekTasks:', error);
    return null;
  }
};

// ================= PROPER CURRENT WEEK DATA =================
userProgressSchema.methods.getCurrentWeekData = async function (pathIndex = 0) {
  try {
    const path = this.pathProgress[pathIndex];
    if (!path) {
      console.log('❌ No path found at index:', pathIndex);
      return null;
    }

    const weeklyGoal = await this.getCurrentWeekTasks(pathIndex);
    const now = new Date();
    const dueDate = path.currentWeekDueDate;
    const isOverdue = dueDate && dueDate <= now && !path.weeklyStatus.isCompleted;
    const daysRemaining = dueDate ? Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24)) : 0;

    const weekData = {
      weeklyGoal: weeklyGoal,
      weekNumber: path.currentWeek,
      dueDate: dueDate,
      isOverdue: isOverdue,
      daysRemaining: daysRemaining > 0 ? daysRemaining : 0,
      isCompleted: path.weeklyStatus.isCompleted,
      tasksCompleted: path.weeklyStatus.tasksCompleted ? path.weeklyStatus.tasksCompleted.length : 0,
      totalTasks: weeklyGoal && weeklyGoal.tasks ? weeklyGoal.tasks.length : 5,
      shiftDays: path.roadmapShiftDays || 0,
      progressPercentage: 0
    };

    // Calculate progress percentage
    if (weekData.totalTasks > 0) {
      weekData.progressPercentage = Math.round((weekData.tasksCompleted / weekData.totalTasks) * 100);
    }

    console.log(`✅ Week data loaded: Week ${weekData.weekNumber}, ${weekData.tasksCompleted}/${weekData.totalTasks} tasks completed`);

    return weekData;
  } catch (error) {
    console.error('❌ Error in getCurrentWeekData:', error);
    return null;
  }
};

// ================= PROPER ROADMAP SHIFTING =================
userProgressSchema.methods.checkAndShiftRoadmap = function () {
  try {
    const now = new Date();
    let needsShift = false;

    this.pathProgress.forEach((path, pathIndex) => {
      if (!path.isCompleted && path.currentWeekDueDate && path.currentWeekDueDate <= now && !path.weeklyStatus.isCompleted) {
        // Calculate days overdue and shift accordingly
        const daysOverdue = Math.ceil((now - path.currentWeekDueDate) / (1000 * 60 * 60 * 24));
        const shiftWeeks = Math.ceil(daysOverdue / 7);

        path.roadmapShiftDays += shiftWeeks * 7;
        path.currentWeekDueDate = new Date(
          path.currentWeekDueDate.getTime() + (shiftWeeks * 7 * 24 * 60 * 60 * 1000)
        );
        path.lastShiftDate = new Date();

        // Reset weekly status
        path.weeklyStatus = {
          isCompleted: false,
          tasksCompleted: [],
          completedAt: null
        };

        // Record shift
        this.weeklyValidation.push({
          pathIndex: pathIndex,
          weekNumber: path.currentWeek,
          validatedAt: new Date(),
          status: 'shifted',
          shiftDays: shiftWeeks * 7
        });

        needsShift = true;
        console.log(`🔄 Roadmap shifted for path ${pathIndex} by ${shiftWeeks} weeks`);
      }
    });

    return needsShift;
  } catch (error) {
    console.error('❌ Error in checkAndShiftRoadmap:', error);
    return false;
  }
};

// ================= PROPER WEEK VALIDATION =================
userProgressSchema.methods.validateAndUnlockNextWeek = async function (pathIndex = 0) {
  try {
    const path = this.pathProgress[pathIndex];
    if (!path || path.isCompleted) return null;

    const now = new Date();

    // Check if due date reached and week is completed
    if (path.currentWeekDueDate && path.currentWeekDueDate <= now && path.weeklyStatus.isCompleted) {
      const weeklyGoal = await this.getCurrentWeekTasks(pathIndex);

      const completedWeek = {
        weekNumber: path.currentWeek,
        completedAt: new Date(),
        tasksCompleted: path.weeklyStatus.tasksCompleted ? path.weeklyStatus.tasksCompleted.length : 0,
        totalTasks: weeklyGoal && weeklyGoal.tasks ? weeklyGoal.tasks.length : 5,
        earlyCompletion: path.weeklyStatus.completedAt < path.currentWeekDueDate
      };

      path.completedWeeks.push(completedWeek);

      // Record successful validation
      this.weeklyValidation.push({
        pathIndex: pathIndex,
        weekNumber: path.currentWeek,
        validatedAt: new Date(),
        status: 'completed',
        shiftDays: 0
      });

      // Move to next week
      path.currentWeek += 1;

      // Check if path is completed
      if (path.currentWeek > (path.duration * 52)) {
        path.isCompleted = true;
        path.completedAt = new Date();
        console.log(`🎓 Path completed!`);
      } else {
        // Set new due date for next week
        path.currentWeekDueDate = new Date();
        path.currentWeekDueDate.setDate(path.currentWeekDueDate.getDate() + 7);

        // Reset weekly status for new week
        path.weeklyStatus = {
          isCompleted: false,
          tasksCompleted: [],
          completedAt: null
        };
      }

      // Update statistics
      this.statistics.totalWeeksCompleted += 1;
      this.statistics.currentStreak += 1;
      this.statistics.lastActiveDate = new Date();

      await this.save();
      console.log(`✅ Week ${completedWeek.weekNumber} validated and unlocked Week ${path.currentWeek}`);
      return completedWeek;
    }

    return null;
  } catch (error) {
    console.error('❌ Error in validateAndUnlockNextWeek:', error);
    return null;
  }
};

// ================= PROPER TASK COMPLETION =================
userProgressSchema.methods.markTaskComplete = async function (pathIndex, taskId) {
  try {
    const path = this.pathProgress[pathIndex];
    if (!path) throw new Error('Path not found');

    // Initialize tasksCompleted array if it doesn't exist
    if (!path.weeklyStatus.tasksCompleted) {
      path.weeklyStatus.tasksCompleted = [];
    }

    // Check if task already completed
    const taskAlreadyCompleted = path.weeklyStatus.tasksCompleted.find(t =>
      t.taskId && t.taskId.toString() === taskId.toString()
    );

    if (!taskAlreadyCompleted) {
      path.weeklyStatus.tasksCompleted.push({
        taskId: taskId,
        completedAt: new Date()
      });

      // Check if all tasks for current week are completed
      const weeklyGoal = await this.getCurrentWeekTasks(pathIndex);
      if (weeklyGoal && weeklyGoal.tasks) {
        const allTasksCompleted = weeklyGoal.tasks.length === path.weeklyStatus.tasksCompleted.length;

        if (allTasksCompleted && !path.weeklyStatus.isCompleted) {
          path.weeklyStatus.isCompleted = true;
          path.weeklyStatus.completedAt = new Date();
          console.log(`🎉 All tasks completed for Week ${path.currentWeek}!`);
        }
      }

      // Update statistics
      this.statistics.totalTasksCompleted += 1;
      this.statistics.currentStreak += 1;
      this.statistics.lastActiveDate = new Date();
    }

    return this.save();
  } catch (error) {
    console.error('❌ Error in markTaskComplete:', error);
    throw error;
  }
};

// ================= PROPER WEEK COMPLETION CHECK =================
userProgressSchema.methods.isCurrentWeekComplete = async function (pathIndex = 0) {
  try {
    const path = this.pathProgress[pathIndex];
    if (!path) return false;

    const weeklyGoal = await this.getCurrentWeekTasks(pathIndex);
    if (!weeklyGoal || !weeklyGoal.tasks) return false;

    return path.weeklyStatus.tasksCompleted &&
      path.weeklyStatus.tasksCompleted.length === weeklyGoal.tasks.length;
  } catch (error) {
    console.error('❌ Error in isCurrentWeekComplete:', error);
    return false;
  }
};

// ================= PROPER WEEK VALIDATION STATUS =================
userProgressSchema.methods.getWeekValidationStatus = function (pathIndex) {
  try {
    const path = this.pathProgress[pathIndex];
    if (!path) return 'unknown';

    const now = new Date();

    if (path.weeklyStatus.isCompleted && path.currentWeekDueDate && path.currentWeekDueDate <= now) {
      return 'ready-to-unlock';
    } else if (path.weeklyStatus.isCompleted) {
      return 'completed-waiting';
    } else if (path.currentWeekDueDate && path.currentWeekDueDate <= now) {
      return 'overdue';
    } else {
      return 'in-progress';
    }
  } catch (error) {
    console.error('❌ Error in getWeekValidationStatus:', error);
    return 'unknown';
  }
};

module.exports = mongoose.model('UserProgress', userProgressSchema);