// Import mongoose - our MongoDB library
const mongoose = require('mongoose');

// Define the structure of our Career data
const careerSchema = new mongoose.Schema({
  // Career name (e.g., "Software Engineering")
  name: { 
    type: String, 
    required: true,  // This field must be provided
    unique: true     // No two careers can have same name
  },
  
  // Short description of the career
  description: { 
    type: String, 
    required: true 
  },
  
  // Detailed orientation information
  orientation: {
    // Main orientation text
    text: { type: String, default: '' },
    
    // Audio file URL for orientation
    audio: { type: String, default: '' },
    
    // Array of pros (advantages)
    pros: [{ type: String }],
    
    // Array of cons (disadvantages) 
    cons: [{ type: String }],
    
    // Salary information for different levels
    salaryRanges: {
      entry: { type: String, default: '' },    // Junior level salary
      mid: { type: String, default: '' },      // Mid-level salary  
      senior: { type: String, default: '' }    // Senior level salary
    }
  },
  
  // Whether this career is active and visible to users
  isActive: { 
    type: Boolean, 
    default: true 
  },
  
  // Who created this career (will be admin user ID)
  createdBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User'  // References User model (we'll create later)
  },
  
  // When this career was created
  createdAt: { 
    type: Date, 
    default: Date.now  // Automatically sets to current date
  }
});

// Create and export the Career model
// This allows us to perform database operations on careers
module.exports = mongoose.model('Career', careerSchema);