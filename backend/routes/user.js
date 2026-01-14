const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const User = require('../models/User');
const { authMiddleware } = require('./auth'); // ✅ IMPORT
const { createNotification } = require('../utils/notify'); // ✅ ADD THIS LINE


// 🖼 Configure Multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // Folder where files will be stored
  },
  filename: function (req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const fileTypes = /jpeg|jpg|png/;
    const extname = fileTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = fileTypes.test(file.mimetype);

    if (extname && mimetype) return cb(null, true);
    cb(new Error('Only .png, .jpg, and .jpeg formats allowed!'));
  }
});

// 👤 Get current logged-in user
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ✏️ Update profile (username, bio, avatar, coverImage)
router.put('/me', authMiddleware, async (req, res) => {
  try {
    const { username, bio, avatar, coverImage } = req.body;
    const updates = {};
    if (username !== undefined) updates.username = username;
    if (bio !== undefined) updates.bio = bio;
    if (avatar !== undefined) updates.avatar = avatar;
    if (coverImage !== undefined) updates.coverImage = coverImage;

    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true }).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'Profile updated successfully', user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});


// 🌍 Public profile by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-passwordHash -email');

    if (!user) return res.status(404).json({ message: 'User not found' });

    // Return subscriber IDs as plain strings
    const subscriberIds = user.subscribers.map(id => id.toString());

    res.json({
      ...user.toObject(),
      subscribers: subscriberIds, // ✅ array of strings
      subscriberCount: subscriberIds.length
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// 🌍 Public profile by USERNAME (Substack-style)
router.get('/by-username/:username', async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select('-passwordHash -email');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const subscriberIds = user.subscribers.map(id => id.toString());
    res.json({
      ...user.toObject(),
      subscribers: subscriberIds,
      subscriberCount: subscriberIds.length
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});
// 📌 SUBSCRIBE to a user
router.post('/:id/subscribe', authMiddleware, async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) return res.status(404).json({ message: 'User not found' });

    const currentUserId = req.user.id;

    // Prevent self-subscribe
    if (currentUserId === targetUser._id.toString()) {
      return res.status(400).json({ message: 'You cannot subscribe to yourself' });
    }

    const isSubscribed = targetUser.subscribers.some(id => id.toString() === currentUserId);

    if (isSubscribed) {
      // Unsubscribe
      targetUser.subscribers = targetUser.subscribers.filter(
        id => id.toString() !== currentUserId
      );
    } else {
      // Subscribe
      targetUser.subscribers.push(currentUserId);
    }

    if (!isSubscribed) {
  await createNotification({
    type: 'subscribe',
    recipientId: targetUser._id,
    senderId: currentUserId
  });
  }

    await targetUser.save();
    res.json({
      subscribed: !isSubscribed,
      subscriberCount: targetUser.subscribers.length
    });
  } catch (err) {
    console.error('Subscribe error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});



module.exports = router;
