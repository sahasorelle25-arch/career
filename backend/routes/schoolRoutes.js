// backend/routes/schoolRoutes.js
const express = require('express');
const router = express.Router();
const { School } = require('../models/School');

// GET /api/schools - list & search with filters
router.get('/', async (req, res) => {
  try {
    const {
      q, location, type, tuitionRange, ranking, programs, sort = 'relevance', page = 1, limit = 12
    } = req.query;

    const filters = {};

    if (location) {
      // match city or region or country loosely
      filters.$or = [
        { city: new RegExp(location, 'i') },
        { region: new RegExp(location, 'i') },
        { country: new RegExp(location, 'i') }
      ];
    }

    if (type) filters.type = new RegExp(type, 'i');
    if (programs) filters.programs = { $in: programs.split(',') };
    if (tuitionRange) filters.tuitionRange = tuitionRange;

    // text search across name/description/programs
    if (q) filters.$text = { $search: q };

    let query = School.find(filters).select('-__v').populate('mentoredBy', 'name');

    // sorting
    if (sort === 'rating') query = query.sort({ rating: -1 });
    else if (sort === 'tuition-low') query = query.sort({ tuition: 1 });
    else if (sort === 'tuition-high') query = query.sort({ tuition: -1 });
    else if (sort === 'alphabetical') query = query.sort({ name: 1 });
    else if (sort === 'relevance' && q) query = query.sort({ score: { $meta: 'textScore' } });

    // pagination
    const pageNum = Math.max(1, parseInt(page, 10));
    const perPage = Math.max(1, Math.min(100, parseInt(limit, 10)));
    const skip = (pageNum - 1) * perPage;

    const total = await School.countDocuments(filters);
    const schools = await query.skip(skip).limit(perPage).exec();

    res.json({ schools, total, page: pageNum, perPage });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET one school by id
router.get('/:id', async (req, res) => {
  try {
    const school = await School.findById(req.params.id).populate('mentoredBy');
    if (!school) return res.status(404).json({ message: 'Not found' });
    res.json({ school });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/schools/:id/apply  -> submit an application
const Application = require('../models/Application');
router.post('/:id/apply', async (req, res) => {
  try {
    const schoolId = req.params.id;
    const { fullName, email, program, documents } = req.body;

    const school = await School.findById(schoolId);
    if (!school) return res.status(404).json({ message: 'School not found' });

    const app = new Application({
      school: schoolId,
      userId: req.user ? req.user._id : undefined,
      fullName,
      email,
      program,
      documents: Array.isArray(documents) ? documents : []
    });

    await app.save();

    res.json({ success: true, applicationId: app._id, message: 'Application submitted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;