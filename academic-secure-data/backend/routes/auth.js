const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const StudentData = require('../models/StudentData');
const { authLimiter } = require('../middleware/rateLimiter');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

// @POST /api/auth/register
router.post('/register', authLimiter, async (req, res) => {
  try {
    const { name, email, password, role, department, year, phone, bloodGroup, rollNo } = req.body;
    if (!name || !email || !password || !role || !department) {
      return res.status(400).json({ message: 'Please fill all required fields' });
    }
    if (role === 'hod') {
      const existingHod = await User.findOne({ role: 'hod', department });
      if (existingHod) return res.status(400).json({ message: 'HOD already exists for this department' });
    }
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'Email already registered' });

    const user = await User.create({ name, email, password, role, department, year, phone, bloodGroup, rollNo });

    if (role === 'student') {
      await StudentData.create({ student: user._id });
    }

    res.status(201).json({
      token: generateToken(user._id),
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, department: user.department, year: user.year }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @POST /api/auth/login
router.post('/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Please provide email and password' });

    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      token: generateToken(user._id),
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, department: user.department, year: user.year }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @GET /api/auth/me
const { protect } = require('../middleware/auth');
router.get('/me', protect, async (req, res) => {
  res.json(req.user);
});

module.exports = router;


/* res.status(201).json(...)  // Created successfully
res.status(400).json(...)  // Bad request (missing fields)
res.status(401).json(...)  // Unauthorized (wrong password)
res.status(500).json(...)  // Server error
*/