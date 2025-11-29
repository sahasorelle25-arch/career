const express = require('express');
const router = express.Router();
const Path = require('../models/Path');
const Career = require('../models/Career');

// @desc    Create a new path under a career
// @route   POST /api/paths
// @access  Admin
router.post('/', async (req, res) => {
  try {
    console.log('📝 Creating new path:', req.body);
    
    const { name, careerId, description, availableDurations, skillsGained, jobRoles } = req.body;
    
    // Validation
    if (!name || !careerId || !description) {
      return res.status(400).json({ 
        message: 'Path name, career ID, and description are required' 
      });
    }

    // Check if career exists
    const career = await Career.findById(careerId);
    if (!career) {
      return res.status(404).json({ 
        message: 'Career not found' 
      });
    }

    // Check if path already exists under this career
    const existingPath = await Path.findOne({ 
      name, 
      careerId 
    });
    
    if (existingPath) {
      return res.status(400).json({ 
        message: 'Path with this name already exists in this career' 
      });
    }

    // Create new path
    const path = new Path({
      name,
      careerId,
      description,
      availableDurations: availableDurations || [1], // Default to 1 year
      skillsGained: skillsGained || [],
      jobRoles: jobRoles || []
    });

    const savedPath = await path.save();
    
    console.log('✅ Path created successfully:', savedPath.name);
    res.status(201).json({
      message: 'Path created successfully',
      path: savedPath
    });
    
  } catch (error) {
    console.error('❌ Path creation error:', error);
    res.status(500).json({ 
      message: 'Server error while creating path',
      error: error.message 
    });
  }
});

// @desc    Get all paths for a specific career
// @route   GET /api/paths/career/:careerId
// @access  Public
router.get('/career/:careerId', async (req, res) => {
  try {
    const careerId = req.params.careerId;
    console.log(`📋 Fetching paths for career: ${careerId}`);
    
    const paths = await Path.find({ 
      careerId, 
      isActive: true 
    }).sort({ name: 1 });
    
    console.log(`✅ Found ${paths.length} paths for career`);
    res.json({
      message: 'Paths fetched successfully',
      count: paths.length,
      paths: paths
    });
    
  } catch (error) {
    console.error('❌ Get paths error:', error);
    res.status(500).json({ 
      message: 'Server error while fetching paths',
      error: error.message 
    });
  }
});

// @desc    Get single path by ID
// @route   GET /api/paths/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const pathId = req.params.id;
    console.log(`🔍 Fetching path with ID: ${pathId}`);
    
    const path = await Path.findById(pathId).populate('careerId');
    
    if (!path) {
      return res.status(404).json({ 
        message: 'Path not found' 
      });
    }
    
    console.log('✅ Path found:', path.name);
    res.json({
      message: 'Path fetched successfully',
      path: path
    });
    
  } catch (error) {
    console.error('❌ Get path error:', error);
    res.status(500).json({ 
      message: 'Server error while fetching path',
      error: error.message 
    });
  }
});

// @desc    Update a path
// @route   PUT /api/paths/:id
// @access  Admin
router.put('/:id', async (req, res) => {
  try {
    const pathId = req.params.id;
    console.log(`🔄 Updating path: ${pathId}`);
    
    const updatedPath = await Path.findByIdAndUpdate(
      pathId,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!updatedPath) {
      return res.status(404).json({ 
        message: 'Path not found' 
      });
    }
    
    console.log('✅ Path updated successfully');
    res.json({
      message: 'Path updated successfully',
      path: updatedPath
    });
    
  } catch (error) {
    console.error('❌ Update path error:', error);
    res.status(500).json({ 
      message: 'Server error while updating path',
      error: error.message 
    });
  }
});

module.exports = router;