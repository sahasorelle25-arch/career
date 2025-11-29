const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Basic Information
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: function () {
      return !this.oauthProvider;
    }
  },

  // Profile Information
  profile: {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    avatar: { type: String, default: '' },
    location: { type: String, default: '' },
    bio: { type: String, default: '' }
  },

  // Authentication
  oauthProvider: {
    type: String,
    enum: ['google', 'github', 'linkedin', null],
    default: null
  },
  oauthId: {
    type: String,
    default: null
  },

  // Role & Permissions
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },

  // User Progress
  userProgress: {
    selectedCareer: { type: mongoose.Schema.Types.ObjectId, ref: 'Career' },
    selectedPaths: [{
      pathId: { type: mongoose.Schema.Types.ObjectId, ref: 'Path' },
      enrollmentDate: { type: Date, default: Date.now },
      currentWeek: { type: Number, default: 1 },
      progress: { type: Number, default: 0 }
    }],
    completedTasks: [{
      taskId: String,
      completedAt: { type: Date, default: Date.now }
    }]
  },

  // System Fields
  isActive: { type: Boolean, default: true },
  emailVerified: { type: Boolean, default: false },
  lastLogin: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// ✅ Keep only needed indexes (prevents duplicate index warning)
userSchema.index({ oauthProvider: 1, oauthId: 1 });


// ✅ PASSWORD HASH HOOK (FIXED - NO next() USAGE)
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;

  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});


// ✅ AUTO UPDATE TIMESTAMP
userSchema.pre('save', function () {
  this.updatedAt = new Date();
});


// ✅ Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};


// ✅ Generate JWT token
userSchema.methods.generateAuthToken = function () {
  const jwt = require('jsonwebtoken');

  return jwt.sign(
    {
      userId: this._id,
      email: this.email,
      role: this.role
    },
    process.env.JWT_SECRET || 'career-compass-secret',
    { expiresIn: '7d' }
  );
};

module.exports = mongoose.model('User', userSchema);
