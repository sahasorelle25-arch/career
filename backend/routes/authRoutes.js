const express = require('express');
const passport = require('passport');
const User = require('../models/User');
const router = express.Router();

/* =========================
   STANDARD AUTH (EMAIL/PASS)
   ========================= */

// REGISTER - role forced to "user"
router.post('/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body;

    // Validation
    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Create user - role is forced
    const user = new User({
      email,
      password,
      profile: {
        firstName,
        lastName
      },
      role: 'user' // SECURITY: No admin creation from frontend
    });

    await user.save();

    const token = user.generateAuthToken();

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        email: user.email,
        profile: user.profile,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: error.message
    });
  }
});


// LOGIN - fixed & hardened
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Find active user only
    const user = await User.findOne({ email, isActive: true });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    const token = user.generateAuthToken();

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        profile: user.profile,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: error.message
    });
  }
});


/* =========================
   GET CURRENT USER
   ========================= */

router.get('/me', async (req, res) => {
  try {
    const userId = req.user?.id;

    const user = await User.findById(userId)
      .select('-password')
      .populate('userProgress.selectedCareer')
      .populate('userProgress.selectedPaths.pathId');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user
    });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});


/* =========================
   OAUTH ROUTES
   ========================= */

// Google
router.get('/google', passport.authenticate('google', {
  scope: ['profile', 'email']
}));

router.get('/google/callback',
  passport.authenticate('google', {
    failureRedirect: '/api/auth/oauth/failure',
    session: false
  }),
  (req, res) => {
    const token = req.user.generateAuthToken();
    res.redirect(`${process.env.FRONTEND_URL}/auth/success?token=${token}`);
  }
);

// GitHub
router.get('/github', passport.authenticate('github', {
  scope: ['user:email']
}));

router.get('/github/callback',
  passport.authenticate('github', {
    failureRedirect: '/api/auth/oauth/failure',
    session: false
  }),
  (req, res) => {
    const token = req.user.generateAuthToken();
    res.redirect(`${process.env.FRONTEND_URL}/auth/success?token=${token}`);
  }
);

// LinkedIn
router.get('/linkedin', passport.authenticate('linkedin'));

router.get('/linkedin/callback',
  passport.authenticate('linkedin', {
    failureRedirect: '/api/auth/oauth/failure',
    session: false
  }),
  (req, res) => {
    const token = req.user.generateAuthToken();
    res.redirect(`${process.env.FRONTEND_URL}/auth/success?token=${token}`);
  }
);


/* =========================
   OAUTH RESPONSE ENDPOINTS
   ========================= */

router.get('/oauth/success', (req, res) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'OAuth authentication failed'
    });
  }

  const token = req.user.generateAuthToken();

  res.json({
    success: true,
    message: 'OAuth login successful',
    token,
    user: {
      id: req.user._id,
      email: req.user.email,
      profile: req.user.profile,
      role: req.user.role
    }
  });
});

router.get('/oauth/failure', (req, res) => {
  res.status(401).json({
    success: false,
    message: 'OAuth authentication failed'
  });
});


/* =========================
   LOGOUT
   ========================= */

router.post('/logout', (req, res) => {
  res.json({
    success: true,
    message: 'Logout successful'
  });
});

module.exports = router;
