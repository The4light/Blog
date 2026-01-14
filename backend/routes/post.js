// backend/routes/post.js
const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const jwt = require('jsonwebtoken');
const { authMiddleware } = require('./auth'); // ✅ IMPORT
const { createNotification } = require('../utils/notify');

// ✅ 1. CREATE
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, content, category, status = 'published', scheduledAt } = req.body;
    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({ message: 'Title and content are required' });
    }
    const newPost = new Post({
      title: title.trim(),
      content: content.trim(),
      category,
      author: req.user.id,
      status,
      ...(scheduledAt && { scheduledAt: new Date(scheduledAt) })
    });
    await newPost.save();
    res.status(201).json({ message: 'Post created', post: newPost });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ✅ 2. DRAFTS (fixed paths)
router.get('/drafts', authMiddleware, async (req, res) => {
  try {
    const drafts = await Post.find({ author: req.user.id, status: 'draft' });
    res.json(drafts);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/drafts/:id', authMiddleware, async (req, res) => {
  try {
    const draft = await Post.findOne({ _id: req.params.id, author: req.user.id, status: 'draft' });
    if (!draft) return res.status(404).json({ message: 'Draft not found' });
    res.json(draft);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/drafts/:id', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findOne({ _id: req.params.id, author: req.user.id, status: 'draft' });
    if (!post) return res.status(404).json({ message: 'Draft not found' });
    const { title, content, category, scheduledAt } = req.body;
    if (title !== undefined) post.title = title;
    if (content !== undefined) post.content = content;
    if (category !== undefined) post.category = category;
    post.scheduledAt = scheduledAt ? new Date(scheduledAt) : null;
    await post.save();
    res.json({ message: 'Draft updated', post });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ✅ 3. LIST
router.get('/', async (req, res) => {
  try {
    let query = { status: 'published' };
    const authHeader = req.headers.authorization;

    if (authHeader?.startsWith('Bearer ')) {
      try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        query = {
          $or: [
            { status: 'published' },
            { author: new mongoose.Types.ObjectId(decoded.id), status: 'draft' }
          ]
        };
      } catch (e) {
        // Keep published-only
      }
    }

    // ✅ Fetch posts with comment count
    const posts = await Post.aggregate([
      { $match: query },
      {
        $lookup: {
          from: 'comments',
          localField: '_id',
          foreignField: 'post',
          as: 'comments'
        }
      },
      {
        $addFields: {
          commentCount: { $size: '$comments' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'author',
          foreignField: '_id',
          as: 'author'
        }
      },
      {
        $unwind: { path: '$author', preserveNullAndEmptyArrays: true }
      },
      {
        $project: {
          comments: 0, // exclude raw comments
          'author.passwordHash': 0,
          'author.email': 0,
          'author.subscribers': 0,
          'author.createdAt': 0,
          'author.coverImage': 0
        }
      }
    ]);

    // 🔍 DEBUG: Log first post to see if commentCount exists
    // console.log('Sample post:', posts[0]);

    res.json(posts);
  } catch (err) {
    console.error('Aggregation error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ✅ 4. SINGLE POST (MUST be after /drafts/:id)
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findOne({ _id: req.params.id, status: 'published' }).populate('author', 'username email');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    const Comment = require('../models/comment');
    const comments = await Comment.find({ post: req.params.id }).populate('author', 'username email').sort({ createdAt: -1 });
    res.json({ ...post.toObject(), comments });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ✅ 5. LIKE/UNLIKE (MUST come AFTER /:id)
router.post('/:id/like', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const userId = req.user.id;
    const hasLiked = post.likes.some(id => id.toString() === userId);

    if (hasLiked) {
      post.likes = post.likes.filter(id => id.toString() !== userId);
    } else {
      post.likes.push(userId);
      await createNotification({
        type: 'like',
        recipientId: post.author.toString(),
        senderId: userId,
        postId: post._id,
        postType: 'Post'
      });
    }

    await post.save();
    res.json({ likesCount: post.likes.length, liked: !hasLiked });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ✅ 6. PUBLISH & DELETE (use :id, but safe because after /:id)
router.patch('/:id/publish', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findOne({ _id: req.params.id, author: req.user.id, status: 'draft' });
    if (!post) return res.status(404).json({ message: 'Draft not found' });
    post.status = 'published';
    post.scheduledAt = null;
    await post.save();
    res.json({ message: 'Post published', post });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});
// POST /posts/:id/view
router.post('/:id/view', async (req, res) => {
  try {
    const post = await Post.findByIdAndUpdate(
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

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const result = await Post.deleteOne({ _id: req.params.id, author: req.user.id, status: 'draft' });
    if (result.deletedCount === 0) return res.status(404).json({ message: 'Draft not found' });
    res.json({ message: 'Draft deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;