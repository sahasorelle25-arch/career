const mongoose = require('mongoose');

// Path = Specialty under a Career (e.g., "Software Engineering" under "Computer Science")
const pathSchema = new mongoose.Schema({
  // Path name (e.g., "Software Engineering", "Data Science")
  name: { 
    type: String, 
    required: true 
  },
  
  // Reference to the parent Career
  careerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Career', 
    required: true 
  },
  
  // Detailed description of this specialty
  description: { 
    type: String, 
    required: true 
  },
  
  // Available durations in years (1, 2, or 3)
  availableDurations: [{ 
    type: Number, 
    enum: [1, 2, 3] 
  }],
  
  // Skills gained after completing this path
  skillsGained: [String],
  
  // Job roles available after completion
  jobRoles: [String],
  
  // Whether this path is active and available
  isActive: { 
    type: Boolean, 
    default: true 
  },
  
  // Admin who created this path
  createdBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  
  // Creation timestamp
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

// Create index for faster queries by careerId
pathSchema.index({ careerId: 1, isActive: 1 });

module.exports = mongoose.model('Path', pathSchema);