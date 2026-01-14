// backend/models/LaceComment.js
const mongoose = require('mongoose');

const laceCommentSchema = new mongoose.Schema({
  lacePost: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LacePost',
    required: true
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('LaceComment', laceCommentSchema);