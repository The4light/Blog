const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Section'
  },
  likes: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  // ✅ DRAFTS & SCHEDULING
  status: {
    type: String,
    enum: ['published', 'draft'],
    default: 'published'
  },
  scheduledAt: {
    type: Date,
    default: null
  },
  // views
views: { type: Number, 
  default: 0 
}
});

module.exports = mongoose.model('Post', postSchema);