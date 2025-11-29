const express = require('express');
const router = express.Router();
const Career = require('../models/Career');
const Path = require('../models/Path'); // ✅ REQUIRED for with-paths route

// ===============================
// CREATE CAREER
// ===============================
router.post('/', async (req, res) => {
  try {
    console.log('📝 Creating new career:', req.body);

    const { name, description, orientation, salaryRanges } = req.body;

    if (!name || !description) {
      return res.status(400).json({
        message: 'Career name and description are required'
      });
    }

    const existingCareer = await Career.findOne({ name });
    if (existingCareer) {
      return res.status(400).json({
        message: 'Career with this name already exists'
      });
    }

    const career = new Career({
      name,
      description,
      orientation: orientation || {},
      salaryRanges: salaryRanges || {}
    });

    const savedCareer = await career.save();

    console.log('✅ Career created successfully:', savedCareer.name);
    res.status(201).json({
      message: 'Career created successfully',
      career: savedCareer
    });

  } catch (error) {
    console.error('❌ Career creation error:', error);
    res.status(500).json({
      message: 'Server error while creating career',
      error: error.message
    });
  }
});


// ===============================
// GET ALL CAREERS
// ===============================
router.get('/', async (req, res) => {
  try {
    console.log('📋 Fetching all careers...');

    const careers = await Career.find({ isActive: true }).sort({ name: 1 });

    console.log(`✅ Found ${careers.length} careers`);
    res.json({
      message: 'Careers fetched successfully',
      count: careers.length,
      careers
    });

  } catch (error) {
    console.error('❌ Get careers error:', error);
    res.status(500).json({
      message: 'Server error while fetching careers',
      error: error.message
    });
  }
});


// ===============================
// ✅ NEW ROUTE - GET CAREER WITH PATHS
// MUST BE BEFORE /:id
// ===============================
router.get('/:id/with-paths', async (req, res) => {
  try {
    const careerId = req.params.id;
    console.log(`🔍 Fetching career with paths: ${careerId}`);

    const career = await Career.findById(careerId);
    if (!career) {
      return res.status(404).json({
        message: 'Career not found'
      });
    }

    const paths = await Path.find({
      careerId,
      isActive: true
    }).sort({ name: 1 });

    console.log(`✅ Found career with ${paths.length} paths`);
    res.json({
      message: 'Career with paths fetched successfully',
      career,
      paths
    });

  } catch (error) {
    console.error('❌ Get career with paths error:', error);
    res.status(500).json({
      message: 'Server error while fetching career with paths',
      error: error.message
    });
  }
});


// ===============================
// GET SINGLE CAREER BY ID
// ===============================
router.get('/:id', async (req, res) => {
  try {
    const careerId = req.params.id;
    console.log(`🔍 Fetching career with ID: ${careerId}`);

    const career = await Career.findById(careerId);

    if (!career) {
      return res.status(404).json({
        message: 'Career not found'
      });
    }

    console.log('✅ Career found:', career.name);
    res.json({
      message: 'Career fetched successfully',
      career
    });

  } catch (error) {
    console.error('❌ Get career error:', error);
    res.status(500).json({
      message: 'Server error while fetching career',
      error: error.message
    });
  }
});

module.exports = router;
