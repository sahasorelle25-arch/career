// backend/routes/weeklyGoalRoutes.js
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose'); // ← THIS WAS MISSING — KILLER BUG
const WeeklyGoal = require('../models/WeeklyGoal');
const Path = require('../models/Path');

// @desc    Create a new weekly goal
// @route   POST /api/weekly-goals
// @access  Admin
router.post('/', async (req, res) => {
  try {
    const { pathId, year, month, week, monthly_objective, weekly_goal, skills_gained, tasks } = req.body;

    if (!pathId || !year || !month || !week || !monthly_objective || !weekly_goal) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const path = await Path.findById(pathId);
    if (!path) return res.status(404).json({ message: 'Path not found' });

    const existing = await WeeklyGoal.findOne({ pathId, year, month, week });
    if (existing) return res.status(400).json({ message: 'Weekly goal already exists' });

    if (!tasks || tasks.length < 3 || tasks.length > 10) {
      return res.status(400).json({ message: 'Must have 3–10 tasks' });
    }

    const weeklyGoal = new WeeklyGoal({
      pathId,
      year,
      month,
      week,
      monthly_objective,
      weekly_goal,
      skills_gained: skills_gained || [],
      tasks: tasks.map(t => ({
        title: t.title,
        description: t.description,
        type: t.type,
        resource_link: t.resource_link || '',
        video_guide: t.video_guide || '',        // ← NOW ACCEPTED
        github_signup: t.github_signup || '',
        tip: t.tip || '',
        estimated_time: t.estimated_time || 60,
        completion_evidence: t.completion_evidence || 'checkbox'
      }))
    });

    const saved = await weeklyGoal.save();
    res.status(201).json({ message: 'Weekly goal created', weeklyGoal: saved });

  } catch (error) {
    console.error('Create weekly goal error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Get all weekly goals for a path
router.get('/path/:pathId', async (req, res) => {
  try {
    const { pathId } = req.params;
    const { year, month } = req.query;

    let query = { pathId };
    if (year) query.year = parseInt(year);
    if (month) query.month = parseInt(month);

    const goals = await WeeklyGoal.find(query).sort({ year: 1, month: 1, week: 1 });
    res.json({ count: goals.length, weeklyGoals: goals });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get roadmap structure
router.get('/path/:pathId/structure', async (req, res) => {
  try {
    const { pathId } = req.params;

    const structure = await WeeklyGoal.aggregate([
      { $match: { pathId: new mongoose.Types.ObjectId(pathId) } }, // ← NOW WORKS
      {
        $group: {
          _id: { year: '$year', month: '$month' },
          weeks: { $push: { week: '$week', goal: '$weekly_goal' } },
          monthlyObjective: { $first: '$monthly_objective' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({ structure });
  } catch (error) {
    console.error('Structure error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Other routes (get one, update) stay the same
router.get('/:id', async (req, res) => {
  try {
    const goal = await WeeklyGoal.findById(req.params.id).populate('pathId');
    if (!goal) return res.status(404).json({ message: 'Not found' });
    res.json({ weeklyGoal: goal });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const updated = await WeeklyGoal.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: 'Not found' });
    res.json({ weeklyGoal: updated });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;