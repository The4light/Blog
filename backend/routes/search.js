// backend/routes/search.js
const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const LacePost = require('../models/LacePost');
const Section = require('../models/Section');

// 🔍 GET /api/search?q=...
router.get('/', async (req, res) => {
  const { q } = req.query;
  if (!q || q.trim().length < 2) {
    return res.json({ posts: [], lacePosts: [], sections: [] });
  }
  const term = q.trim();

  try {
    // 📝 Blog Posts: search title + content (using regex for simplicity)
    const posts = await Post.find({
      $or: [
        { title: { $regex: term, $options: 'i' } },
        { content: { $regex: term, $options: 'i' } }
      ]
    }).populate('author', 'username');

    // 🧵 Lace Posts: search content
    const lacePosts = await LacePost.find({
      content: { $regex: term, $options: 'i' }
    }).populate('author', 'username');

    // 📂 Sections: search name + description
    const sections = await Section.find({
      $or: [
        { name: { $regex: term, $options: 'i' } },
        { description: { $regex: term, $options: 'i' } }
      ]
    }).populate('createdBy', 'username');

    res.json({
      posts,
      lacePosts,
      sections
    });
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ message: 'Search failed' });
  }
});

module.exports = router;