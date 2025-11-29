const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const session = require('express-session');
const passport = require('passport');
require('dotenv').config();

require('./config/passport');

const app = express();

/* ========================
   GLOBAL MIDDLEWARE
======================== */
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'career-compass-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, secure: false, sameSite: 'lax' }
}));

app.use(passport.initialize());
app.use(passport.session());

/* ========================
   DATABASE
======================== */
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/career-compass')
  .then(() => console.log('MongoDB Connected'))
  .catch(err => {
    console.error('MongoDB Error:', err);
    process.exit(1);
  });

/* ========================
   ROUTES — ORDER MATTERS!
======================== */
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/users', require('./routes/userProgressRoutes'));
app.use('/api/careers', require('./routes/careerRoutes'));
app.use('/api/paths', require('./routes/pathRoutes'));
app.use('/api/weekly-goals', require('./routes/weeklyGoalRoutes'));

// SCHOOL PILLAR ROUTES — FULLY ACTIVE
app.use('/api/schools', require('./routes/schoolRoutes'));
// Admin school management
app.use('/api/admin/schools', require('./routes/adminSchoolRoutes'));

// Serve uploads (logos, photos)
app.use('/uploads', express.static('uploads'));

/* ========================
   HEALTH CHECK
======================== */
app.get('/', (req, res) => {
  res.json({
    status: 'OK',
    service: 'Career Compass API',
    pillar: 'School Search Engine ACTIVE',
    time: new Date().toISOString()
  });
});

/* ========================
   ERROR HANDLER
======================== */
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({ success: false, message: 'Server Error' });
});

/* ========================
   START SERVER
======================== */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Career Compass Backend Running on PORT ${PORT}`);
  console.log(`School Pillar 100% LIVE`);
  console.log(`Visit: http://localhost:3000/schools`);
});