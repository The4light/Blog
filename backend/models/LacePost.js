// backend/models/LacePost.js
const mongoose = require('mongoose');

const lacePostSchema = new mongoose.Schema({
  content: {
    type: String,
    required: true,
    maxlength: 280
  },
  mediaType: {
    type: String,
    enum: ['image', 'video', 'audio', 'link', null],
    default: null
  },
  mediaUrl: {
    type: String,
    default: ''
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  // views 
views: { 
  type: Number,
   default: 0
   }
});

module.exports = mongoose.model('LacePost', lacePostSchema);