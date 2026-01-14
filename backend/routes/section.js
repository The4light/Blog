// backend/routes/section.js
const express = require('express');
const router = express.Router();
const Section = require('../models/Section');
const Post = require('../models/Post');
const jwt = require('jsonwebtoken');
const slugify = require('slugify');
const { isValidObjectId } = require('mongoose');
const { authMiddleware } = require('./auth'); // ✅ IMPORT


// Test route — DELETE AFTER
router.get('/test', (req, res) => {
  res.json({ message: 'Section routes are working!' });
});

// =======================
// ➕ Create Section
// =======================
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ message: 'Section name is required' });
    }

    const slug = slugify(name.trim(), { lower: true, strict: true });
    if (!slug) {
      return res.status(400).json({ message: 'Invalid section name' });
    }

    const existing = await Section.findOne({ slug });
    if (existing) {
      return res.status(400).json({ message: 'A section with this name already exists' });
    }

    const newSection = new Section({
      name: name.trim(),
      slug,
      description: description?.trim() || '',
      createdBy: req.user.id
    });

    await newSection.save();
    res.status(201).json({ message: 'Section created successfully', section: newSection });
  } catch (err) {
    console.error('Error creating section:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// =======================
// 📄 Get all sections
// =======================
router.get('/', async (req, res) => {
  try {
    const sections = await Section.find()
      .populate('createdBy', 'username email')
      .sort({ createdAt: -1 });
    res.json(sections);
  } catch (err) {
    console.error('Error fetching sections:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// =======================
// 🔍 Get section by slug
// =======================
router.get('/slug/:slug', async (req, res) => {
  try {
    const section = await Section.findOne({ slug: req.params.slug })
      .populate('createdBy', 'username email');
    if (!section) {
      return res.status(404).json({ message: 'Section not found' });
    }
    res.json(section);
  } catch (err) {
    console.error('Error fetching section by slug:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// =======================
// 📂 Get posts by section slug  ← ✅ RESTORE THIS!
// =======================
router.get('/slug/:slug/posts', async (req, res) => {
  try {
    const section = await Section.findOne({ slug: req.params.slug });
    if (!section) {
      return res.status(404).json({ message: 'Section not found' });
    }

    const posts = await Post.find({ category: section._id })
      .populate('author', 'username email')
      .sort({ createdAt: -1 });

    res.json({ section, posts });
  } catch (err) {
    console.error('Error fetching posts by section slug:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// =======================
// 📂 Get posts by section ID
// =======================
router.get('/:sectionId/posts', async (req, res) => {
  try {
    const { sectionId } = req.params;

    if (!isValidObjectId(sectionId)) {
      return res.status(400).json({ 
        message: 'Invalid section ID. Use /slug/:slug/posts for slug-based lookup.' 
      });
    }

    const section = await Section.findById(sectionId);
    if (!section) {
      return res.status(404).json({ message: 'Section not found' });
    }

    const posts = await Post.find({ category: section._id })
      .populate('author', 'username email')
      .sort({ createdAt: -1 });

    res.json({ section, posts });
  } catch (err) {
    console.error('Error fetching posts by section ID:', err);
    res.status(500).json({ message: 'Server error' });
  }

});


  // ➕ Create a new post inside a section (by slug)
router.post('/slug/:slug/posts', authMiddleware, async (req, res) => {
  try {
    const section = await Section.findOne({ slug: req.params.slug });
    if (!section) return res.status(404).json({ message: 'Section not found' });

    const { title, content } = req.body;
    if (!title || !content) return res.status(400).json({ message: 'Missing fields' });

    const newPost = new Post({
      title,
      content,
      author: req.user.id,
      category: section._id,
      status:'published',
    });

    await newPost.save();
    res.status(201).json({ message: 'Post created in section', post: newPost });
  } catch (err) {
    console.error('Error creating post in section:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// =======================
// 📝 Update section (slug-safe)
// =======================
router.put('/:sectionId', authMiddleware, async (req, res) => {
  try {
    const section = await Section.findById(req.params.sectionId);
    if (!section) {
      return res.status(404).json({ message: 'Section not found' });
    }

    if (section.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this section' });
    }

    const { name, description } = req.body;

    if (name !== undefined) {
      if (!name?.trim()) {
        return res.status(400).json({ message: 'Section name cannot be empty' });
      }

      const newSlug = slugify(name.trim(), { lower: true, strict: true });
      if (!newSlug) {
        return res.status(400).json({ message: 'Invalid section name' });
      }

      // Ensure no other section uses this slug
      const slugExists = await Section.findOne({
        slug: newSlug,
        _id: { $ne: section._id } // exclude current section
      });

      if (slugExists) {
        return res.status(400).json({ message: 'Another section already uses this name' });
      }

      section.name = name.trim();
      section.slug = newSlug;
    }

    if (description !== undefined) {
      section.description = description?.trim() || '';
    }

    await section.save();
    res.json({ message: 'Section updated successfully', section });
  } catch (err) {
    console.error('Error updating section:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// =======================
// 🗑️ Delete section
// =======================
router.delete('/:sectionId', authMiddleware, async (req, res) => {
  try {
    const section = await Section.findById(req.params.sectionId);
    if (!section) {
      return res.status(404).json({ message: 'Section not found' });
    }

    if (section.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this section' });
    }

    await section.deleteOne();
    res.json({ message: 'Section deleted successfully' });
  } catch (err) {
    console.error('Error deleting section:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;