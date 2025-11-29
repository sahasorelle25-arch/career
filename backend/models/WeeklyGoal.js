// backend/models/WeeklyGoal.js
// THIS IS THE FINAL, BULLETPROOF VERSION
// NO MORE "next is not a function"

const mongoose = require('mongoose');

// Task sub-schema (allows video_guide, etc.)
const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  type: {
    type: String,
    enum: ['theory', 'practice', 'project', 'moral', 'research'],
    required: true
  },
  resource_link: String,
  video_guide: String,
  github_signup: String,
  tip: String,
  estimated_time: Number,
  completion_evidence: {
    type: String,
    enum: ['checkbox', 'project_submission', 'quiz', 'code_submission', 'reflection'],
    default: 'checkbox'
  }
}, { _id: true });

const weeklyGoalSchema = new mongoose.Schema({
  pathId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Path',
    required: true
  },
  year: { type: Number, required: true },
  month: { type: Number, required: true },
  week: { type: Number, required: true },

  monthly_objective: { type: String, required: true },
  weekly_goal: { type: String, required: true },
  skills_gained: [{ type: String }],
  tasks: [taskSchema],

  isPublished: { type: Boolean, default: true }
}, { timestamps: true });

weeklyGoalSchema.index({ pathId: 1, year: 1, month: 1, week: 1 }, { unique: true });

// 52-week math
weeklyGoalSchema.statics.weekNumberToPosition = function (weekNumber) {
  const year = Math.floor((weekNumber - 1) / 52) + 1;
  const weekInYear = ((weekNumber - 1) % 52) + 1;
  const month = Math.floor((weekInYear - 1) / 4) + 1;
  const weekInMonth = ((weekInYear - 1) % 4) + 1;
  return { year, month, week: weekInMonth };
};

module.exports = mongoose.model('WeeklyGoal', weeklyGoalSchema);