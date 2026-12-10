// /api/users - admin manages staff accounts
const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { protect, allowRoles } = require('../middleware/auth');

const router = express.Router();

// GET /api/users/hosts - list of employees (anyone logged in can see, used in dropdowns)
router.get('/hosts', protect, async (req, res) => {
  try {
    const hosts = await User.find({ role: 'employee' }).select('name department').sort({ name: 1 });
    res.json(hosts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/users - admin only, all users
router.get('/', protect, allowRoles('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/users - admin creates a staff member
router.post('/', protect, allowRoles('admin'), async (req, res) => {
  try {
    const { name, email, password, role, phone, department } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Name, email, password and role are required' });
    }
    if (!['admin', 'security', 'employee'].includes(role)) {
      return res.status(400).json({ message: 'Role must be admin, security or employee' });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ message: 'Email already used' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashed,
      role,
      phone: phone || '',
      department: department || '',
    });

    const data = user.toObject();
    delete data.password;
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/users/:id - admin only (cannot delete yourself)
router.delete('/:id', protect, allowRoles('admin'), async (req, res) => {
  try {
    if (req.params.id === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot delete your own account' });
    }
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
