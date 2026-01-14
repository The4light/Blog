// backend/routes/analytics.js
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Post = require('../models/Post');
const LacePost = require('../models/LacePost');
const User = require('../models/User');
const Comment = require('../models/comment');
const LaceComment = require('../models/LaceComment');
const { authMiddleware } = require('./auth'); // ✅ IMPORT

// GET /api/analytics/overview
router.get('/overview', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    const [blogPosts, lacePosts, subscribers, blogLikes, laceLikes, blogComments, laceComments, blogViews, laceViews] = await Promise.all([
      Post.countDocuments({ author: userId }),
      LacePost.countDocuments({ author: userId }),
      User.countDocuments({ subscribers: userId }),
      Post.aggregate([{ $match: { author: userId } }, { $group: { _id: null, total: { $sum: { $size: "$likes" } } } }]),
      LacePost.aggregate([{ $match: { author: userId } }, { $group: { _id: null, total: { $sum: { $size: "$likes" } } } }]),
      Comment.countDocuments({ post: { $in: (await Post.find({ author: userId }).select('_id')) } }),
      LaceComment.countDocuments({ lacePost: { $in: (await LacePost.find({ author: userId }).select('_id')) } }),
      Post.aggregate([{ $match: { author: userId } }, { $group: { _id: null, total: { $sum: "$views" } } }]),
      LacePost.aggregate([{ $match: { author: userId } }, { $group: { _id: null, total: { $sum: "$views" } } }])
    ]);

    res.json({
      totalPosts: blogPosts + lacePosts,
      totalBlogPosts: blogPosts,
      totalLacePosts: lacePosts,
      totalSubscribers: subscribers,
      totalLikes: (blogLikes[0]?.total || 0) + (laceLikes[0]?.total || 0),
      totalComments: blogComments + laceComments,
      totalViews: (blogViews[0]?.total || 0) + (laceViews[0]?.total || 0)
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/analytics/subscribers-growth
router.get('/subscribers-growth', authMiddleware, async (req, res) => {
  try {
    // Get all subscribers with their subscription date
    const user = await User.findById(req.user.id).select('subscribers');
    const subscriberIds = user.subscribers;

    // Fetch subscriber creation dates (approximate growth)
    const subscribers = await User.find({ _id: { $in: subscriberIds } }).select('createdAt');
    const growth = {};

    // Group by date
    subscribers.forEach(sub => {
      const date = sub.createdAt.toISOString().split('T')[0];
      growth[date] = (growth[date] || 0) + 1;
    });

    // Build cumulative data for last 30 days
    const data = [];
    let count = 0;
    const today = new Date();
    for (let i = 30; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      count += growth[dateStr] || 0;
      data.push({ date: dateStr, count });
    }

    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/analytics/top-posts
router.get('/top-posts', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    // Get top blog posts
    const topBlogPosts = await Post.find({ author: userId })
      .sort({ likes: -1, views: -1 })
      .limit(3)
      .select('title likes views createdAt');

    // Get top lace posts
    const topLacePosts = await LacePost.find({ author: userId })
      .sort({ likes: -1, views: -1 })
      .limit(3)
      .select('content likes views createdAt');

    res.json({
      topLiked: [...topBlogPosts, ...topLacePosts].sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0)).slice(0, 3),
      topViewed: [...topBlogPosts, ...topLacePosts].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 3)
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;