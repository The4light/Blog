// backend/models/Section.js
const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema({
  name: 
  { 
    type: String,
     required: true,
      unique: true
     },
  slug: 
  { 
    type: String, 
    required: true, 
    unique: true 
  },
  description:  
   { 
    type: String 
   },
  createdBy: 
  { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true
  },
  createdAt: 
  { 
    type: Date, 
     default: Date.now
  }
});

module.exports = mongoose.model('Section', sectionSchema);
