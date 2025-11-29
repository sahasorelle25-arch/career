// backend/middleware/auth.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// STANDARD AUTH MIDDLEWARE – FIXED
const auth = async (req, res, next) => {
  try {
    const header = req.header('Authorization');

    if (!header || !header.startsWith('Bearer ')) {
      console.error('❌ No auth header or malformed Bearer');
      return res.status(401).json({
        success: false,
        message: 'Authorization token missing or malformed'
      });
    }

    const token = header.replace('Bearer ', '').trim();

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'career-compass-secret');
    console.log('✅ Token decoded:', { userId: decoded.userId, id: decoded.id, email: decoded.email });

    const userId = decoded.userId || decoded.id;
    console.log(`🔍 Looking up user with ID: ${userId}`);

    const user = await User.findById(userId).select('-password');

    if (!user) {
      console.error(`❌ User not found in DB for ID: ${userId}`);
      return res.status(401).json({
        success: false,
        message: 'User not found for this token'
      });
    }

    console.log(`✅ User found: ${user.email} (${user._id})`);

    // CRITICAL FIX: Use .id (standard convention) NOT .userId
    req.user = user;                    // Full user object
    req.user.id = user._id.toString(); // Ensure req.user.id exists

    console.log('✅ Authenticated →', req.user.id, req.user.email);
    next();
  } catch (error) {
    console.error('Auth middleware error:', error.message);

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired' });
    }
    res.status(500).json({ success: false, message: 'Authentication server error' });
  }
};

// ADMIN AUTH
const adminAuth = async (req, res, next) => {
  await auth(req, res, () => { });
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required'
    });
  }
  next();
};

// OPTIONAL AUTH (for public routes that enhance when logged in)
const optionalAuth = async (req, res, next) => {
  try {
    const header = req.header('Authorization');
    if (!header || !header.startsWith('Bearer ')) return next();

    const token = header.replace('Bearer ', '').trim();
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'career-compass-secret');
    const user = await User.findById(decoded.userId || decoded.id).select('-password');

    if (user) {
      req.user = user;
      req.user.id = user._id.toString();
    }
    next();
  } catch (error) {
    next(); // Fail silently
  }
};

module.exports = { auth, adminAuth, optionalAuth };