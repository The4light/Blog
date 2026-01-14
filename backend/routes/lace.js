const express = require('express');
const router = express.Router();
const LacePost = require('../models/LacePost');
const LaceComment = require('../models/LaceComment');
const jwt = require('jsonwebtoken');
const { authMiddleware } = require('./auth'); // ✅ IMPORT
const { createNotification } = require('../utils/notify');

// Create Lace post
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { content, mediaType, mediaUrl } = req.body;
    if (!content?.trim()) return res.status(400).json({ message: 'Content required' });

    const newPost = new LacePost({
      content: content.trim(),
      mediaType,
      mediaUrl: mediaUrl || '',
      author: req.user.id
    });

    await newPost.save();
    res.status(201).json({ post: newPost });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all Lace posts
router.get('/', async (req, res) => {
  try {
    const posts = await LacePost.find()
      .populate('author', 'username avatar')
      .sort({ createdAt: -1 })
      .limit(50);
    const postsWithMeta = posts.map(post => ({
      ...post.toObject(),
      likesCount: post.likes.length
    }));
    res.json(postsWithMeta);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single Lace post
router.get('/:id', async (req, res) => {
  try {
    const post = await LacePost.findById(req.params.id).populate('author', 'username avatar');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json(post);
  } catch (err) {
    console.error('Error fetching Lace post:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Like/Unlike Lace
router.post('/:id/like', authMiddleware, async (req, res) => {
  try {
    const post = await LacePost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const userId = req.user.id;
    const hasLiked = post.likes.some(id => id.toString() === userId);

    if (hasLiked) {
      post.likes = post.likes.filter(id => id.toString() !== userId);
    } else {
      post.likes.push(userId);
      // 🔔 Notify on new like
      await createNotification({
        type: 'like',
        recipientId: post.author.toString(),
        senderId: userId,
        postId: post._id,
        postType: 'LacePost'
      });
    }

    await post.save();
    res.json({ likesCount: post.likes.length, liked: !hasLiked });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create Lace comment
router.post('/:postId/comments', authMiddleware, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content?.trim()) {
      return res.status(400).json({ message: 'Comment content required' });
    }

    const post = await LacePost.findById(req.params.postId);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const newComment = new LaceComment({
      lacePost: req.params.postId,
      author: req.user.id,
      content: content.trim()
    });

    await newComment.save();

    // 🔔 Notify on new comment
    await createNotification({
      type: 'comment',
      recipientId: post.author.toString(),
      senderId: req.user.id,
      postId: post._id,
      postType: 'LacePost'
    });

    res.status(201).json({ comment: newComment });
  } catch (err) {
    console.error('Create comment error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});
// POST /lace/:id/view
router.post('/:id/view', async (req, res) => {
  try {
    const post = await LacePost.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    );
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json({ views: post.views });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get Lace comments
router.get('/:postId/comments', async (req, res) => {
  try {
    const comments = await LaceComment.find({ lacePost: req.params.postId })
      .populate('author', 'username avatar')
      .sort({ createdAt: 1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;