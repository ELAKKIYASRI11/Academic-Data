const express = require('express');
const router = express.Router();
const User = require('../models/User');
const StudentData = require('../models/StudentData');
const { protect, authorize } = require('../middleware/auth');

const adminOnly = [protect, authorize('admin')];

// Get all users filtered by year/dept/role
router.get('/users', ...adminOnly, async (req, res) => {
  try {
    const { year, department, role } = req.query;
    const filter = {};
    if (year) filter.year = year;
    if (department) filter.department = department;
    if (role) filter.role = role;
    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get single user
router.get('/users/:id', ...adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Add user by admin
router.post('/users', ...adminOnly, async (req, res) => {
  try {
    const { name, email, password, role, department, year, phone, bloodGroup, rollNo, specialLabName, specialLabIncharge } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already exists' });
    const user = await User.create({ name, email, password, role, department, year, phone, bloodGroup, rollNo, specialLabName, specialLabIncharge });
    if (role === 'student') await StudentData.create({ student: user._id });
    res.status(201).json({ ...user.toObject(), password: undefined });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Update user
router.put('/users/:id', ...adminOnly, async (req, res) => {
  try {
    const updates = { ...req.body };
    delete updates.password;
    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Delete user
router.delete('/users/:id', ...adminOnly, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'student') await StudentData.findOneAndDelete({ student: req.params.id });
    res.json({ message: 'User deleted successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get dashboard stats
router.get('/dashboard', ...adminOnly, async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalStaff = await User.countDocuments({ role: 'staff' });
    const totalHODs = await User.countDocuments({ role: 'hod' });
    const depts = ['ECE', 'CSE', 'MECH', 'EEE', 'CIVIL', 'IT', 'AIDS', 'AIML'];
    const deptStats = await Promise.all(depts.map(async (dept) => ({
      department: dept,
      students: await User.countDocuments({ role: 'student', department: dept }),
      staff: await User.countDocuments({ role: 'staff', department: dept }),
    })));
    res.json({ totalStudents, totalStaff, totalHODs, deptStats });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
