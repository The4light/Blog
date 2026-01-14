// backend/routes/notification.js
const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');

// ✅ Import authMiddleware correctly
const { authMiddleware } = require('./auth');

router.get('/', authMiddleware, async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.user.id })
      .populate('sender', 'username avatar')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(notifications);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.patch('/:id/read', authMiddleware, async (req, res) => {
  try {
    const notif = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user.id },
      { read: true },
      { new: true }
    );
    if (!notif) return res.status(404).json({ message: 'Not found' });
    res.json(notif);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.patch('/read-all', authMiddleware, async (req, res) => {
  try {
    await Notification.updateMany(
      { recipient: req.user.id, read: false },
      { read: true }
    );
    res.json({ message: 'All read' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// backend/routes/notification.js
router.delete('/clear', authMiddleware, async (req, res) => {
  try {
    await Notification.deleteMany({
      recipient: req.user.id,
      read: true
    });
    res.json({ message: 'Cleared read notifications' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});


module.exports = router; // ✅ Export router, not object