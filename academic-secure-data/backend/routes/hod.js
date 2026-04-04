const express = require('express');
const router = express.Router();
const User = require('../models/User');
const StudentData = require('../models/StudentData');
const Deadline = require('../models/Deadline');
const { protect, authorize } = require('../middleware/auth');

const hodOnly = [protect, authorize('hod')];

// HOD profile
router.get('/profile', ...hodOnly, async (req, res) => {
  res.json(req.user);
});

router.put('/profile', ...hodOnly, async (req, res) => {
  try {
    const updates = { ...req.body };
    delete updates.password; delete updates.role;
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password');
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get all staff in HOD's department
router.get('/staff', ...hodOnly, async (req, res) => {
  try {
    const staff = await User.find({ role: 'staff', department: req.user.department }).select('-password');
    res.json(staff);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Update staff details
router.put('/staff/:id', ...hodOnly, async (req, res) => {
  try {
    const updates = { ...req.body };
    delete updates.password; delete updates.role;
    const staff = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'staff', department: req.user.department },
      updates, { new: true }
    ).select('-password');
    if (!staff) return res.status(404).json({ message: 'Staff not found' });
    res.json(staff);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get all students in HOD's dept (optional year filter)
router.get('/students', ...hodOnly, async (req, res) => {
  try {
    const { year } = req.query;
    const filter = { role: 'student', department: req.user.department };
    if (year) filter.year = year;
    const students = await User.find(filter).select('-password');
    res.json(students);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Set deadline for a staff member
router.post('/deadline', ...hodOnly, async (req, res) => {
  try {
    const { staffId, deadline } = req.body;
    const staff = await User.findOne({ _id: staffId, role: 'staff', department: req.user.department });
    if (!staff) return res.status(404).json({ message: 'Staff not found in your department' });
    const dl = await Deadline.findOneAndUpdate(
      { staff: staffId },
      { staff: staffId, hod: req.user._id, department: req.user.department, deadline: new Date(deadline) },
      { upsert: true, new: true }
    );
    res.json(dl);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get deadlines for all staff in dept
router.get('/deadlines', ...hodOnly, async (req, res) => {
  try {
    const deadlines = await Deadline.find({ department: req.user.department }).populate('staff', 'name email');
    res.json(deadlines);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// HOD can edit/update student data (after deadline)
router.get('/students/:id/data', ...hodOnly, async (req, res) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student', department: req.user.department });
    if (!student) return res.status(404).json({ message: 'Student not found' });
    const data = await StudentData.findOne({ student: req.params.id }).populate('student', '-password');
    res.json(data);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put('/students/:id/data', ...hodOnly, async (req, res) => {
  try {
    const data = await StudentData.findOneAndUpdate(
      { student: req.params.id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!data) return res.status(404).json({ message: 'Student data not found' });
    res.json(data);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
