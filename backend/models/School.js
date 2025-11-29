// backend/models/School.js
const mongoose = require('mongoose');

const specialtySchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: String,
  level: { type: String, enum: ['BTS', 'HND', 'License', 'Bachelor', 'Master'], required: true },
  durationYears: { type: Number, required: true },
  tuitionYear1: Number,
  tuitionOtherYears: Number,
  hasConcours: { type: Boolean, default: false },
  requirements: String,
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' }
});

const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  school: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true }
});

const schoolSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  shortName: String,
  type: { type: String, enum: ['state-university', 'private-university', 'higher-institute', 'technical', 'college'], required: true },
  authorizationNumber: String,
  isAuthorized: { type: Boolean, default: false },
  mentoredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'School' },
  region: String,
  city: String,
  quarter: String,
  phone: [String],
  email: String,
  website: String,
  facebook: String,
  instagram: String,
  logo: String,
  description: String,
  address: String,
  country: String,
  programs: [String],
  specialties: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Specialty' }],
  tuition: { type: String },
  coverPhoto: String,
  tuitionRange: String,
  students: Number,
  founded: Number,
  accreditation: String,
  featured: { type: Boolean, default: false },
  scholarships: { type: Boolean, default: false },
  onlinePrograms: { type: Boolean, default: false },
  facilities: [String],
  tags: [String],
  applicationEnabled: { type: Boolean, default: false },
  applicationDeadline: Date,
  applicationFee: Number,
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  isVerified: { type: Boolean, default: false }
}, { timestamps: true });

// Text index for search across common fields
schoolSchema.index({ name: 'text', shortName: 'text', description: 'text', programs: 'text', tags: 'text' });

module.exports = {
  School: mongoose.model('School', schoolSchema),
  Department: mongoose.model('Department', departmentSchema),
  Specialty: mongoose.model('Specialty', specialtySchema)
};