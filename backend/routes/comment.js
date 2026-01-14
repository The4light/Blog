const express = require('express');
const router = express.Router();
const Comment = require('../models/comment');
const Post = require('../models/Post');
const jwt = require('jsonwebtoken');
const { authMiddleware } = require('./auth'); // ✅ IMPORT
const { createNotification } = require('../utils/notify');


// CREATE COMMENT
router.post('/:postId', authMiddleware, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ message: 'Comment content required' });

    const post = await Post.findById(req.params.postId);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const newComment = new Comment({
      post: req.params.postId,
      author: req.user.id,
      content
    });

    await newComment.save();

    // 🔔 Notify on new comment
    await createNotification({
      type: 'comment',
      recipientId: post.author.toString(),
      senderId: req.user.id,
      postId: post._id,
      postType: 'Post'
    });

    res.status(201).json({
      message: 'Comment added successfully',
      comment: newComment
    });
  } catch (err) {
    console.error('Error creating comment:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET COMMENTS
router.get('/:postId', async (req, res) => {
  try {
    const comments = await Comment.find({ post: req.params.postId })
      .populate('author', 'username email')
      .sort({ createdAt: -1 });
    res.json(comments);
  } catch (err) {
    console.error('Error fetching comments:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// UPDATE COMMENT
router.put('/:commentId', authMiddleware, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ message: 'New content required' });

    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    if (comment.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to edit this comment' });
    }

    comment.content = content;
    await comment.save();
    res.json({ message: 'Comment updated successfully', comment });
  } catch (err) {
    console.error('Error updating comment:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE COMMENT
router.delete('/:commentId', authMiddleware, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    if (comment.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }

    await comment.deleteOne();
    res.json({ message: 'Comment deleted successfully' });
  } catch (err) {
    console.error('Error deleting comment:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// LIKE COMMENT
router.post('/:commentId/like', authMiddleware, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    if (!Array.isArray(comment.likes)) comment.likes = [];
    const userId = req.user.id;
    const hasLiked = comment.likes.includes(userId);

    if (hasLiked) {
      comment.likes = comment.likes.filter(id => id.toString() !== userId);
    } else {
      comment.likes.push(userId);
    }

    await comment.save();
    res.json({
      message: hasLiked ? 'Comment unliked' : 'Comment liked',
      likesCount: comment.likes.length
    });
  } catch (err) {
    console.error('Error liking comment:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;