// /api/visitors - visitor registration (details + photo)
const express = require('express');
const Visitor = require('../models/Visitor');
const { protect, allowRoles } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { findOrCreateVisitor } = require('../utils/visitorHelper');

const router = express.Router();

// GET /api/visitors?search=abc  - staff can see all visitors
router.get('/', protect, allowRoles('admin', 'security'), async (req, res) => {
  try {
    const filter = {};
    if (req.query.search) {
      const regex = new RegExp(req.query.search, 'i');
      filter.$or = [{ name: regex }, { email: regex }, { company: regex }, { phone: regex }];
    }
    const visitors = await Visitor.find(filter).sort({ createdAt: -1 });
    res.json(visitors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/visitors - security/admin registers a visitor with photo
router.post('/', protect, allowRoles('admin', 'security'), upload.single('photo'), async (req, res) => {
  try {
    const { name, email } = req.body;
    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required' });
    }

    const data = { ...req.body };
    if (req.file) data.photo = req.file.filename;

    const visitor = await findOrCreateVisitor(data);
    res.status(201).json(visitor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/visitors/me - logged in visitor's own profile
router.get('/me', protect, allowRoles('visitor'), async (req, res) => {
  try {
    const visitor = await Visitor.findOne({ userId: req.user._id });
    if (!visitor) return res.status(404).json({ message: 'Profile not found' });
    res.json(visitor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/visitors/me - visitor updates own details and photo
router.put('/me', protect, allowRoles('visitor'), upload.single('photo'), async (req, res) => {
  try {
    const visitor = await Visitor.findOne({ userId: req.user._id });
    if (!visitor) return res.status(404).json({ message: 'Profile not found' });

    const fields = ['name', 'phone', 'company', 'idType', 'idNumber'];
    fields.forEach(function (f) {
      if (req.body[f] !== undefined) visitor[f] = req.body[f];
    });
    if (req.file) visitor.photo = req.file.filename;

    await visitor.save();
    res.json(visitor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
