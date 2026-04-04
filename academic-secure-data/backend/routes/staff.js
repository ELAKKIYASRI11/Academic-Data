const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const User = require('../models/User');
const StudentData = require('../models/StudentData');
const Deadline = require('../models/Deadline');
const { protect, authorize } = require('../middleware/auth');

const staffOnly = [protect, authorize('staff')];

// Multer setup for hall ticket PDF
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `hallticket_${req.params.id}_${Date.now()}${path.extname(file.originalname)}`),
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files allowed'), false);
  },
  limits: { fileSize: 10 * 1024 * 1024 },
});

// Check if staff has edit access (deadline not passed)
const checkDeadline = async (staffId, res) => {
  const dl = await Deadline.findOne({ staff: staffId });
  if (!dl) return true; // no deadline set = full access
  if (new Date() > new Date(dl.deadline)) {
    res.status(403).json({ message: 'Edit deadline has passed. Contact your HOD.' });
    return false;
  }
  return true;
};

// Staff profile
router.get('/profile', ...staffOnly, async (req, res) => res.json(req.user));

router.put('/profile', ...staffOnly, async (req, res) => {
  try {
    const updates = { ...req.body };
    delete updates.password; delete updates.role;
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password');
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get students in staff's dept
router.get('/students', ...staffOnly, async (req, res) => {
  try {
    const { year } = req.query;
    const filter = { role: 'student', department: req.user.department };
    if (year) filter.year = year;
    const students = await User.find(filter).select('-password');
    res.json(students);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get student data
router.get('/students/:id/data', ...staffOnly, async (req, res) => {
  try {
    const data = await StudentData.findOne({ student: req.params.id }).populate('student', '-password');
    if (!data) return res.status(404).json({ message: 'Student data not found' });
    res.json(data);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Update student data (deadline enforced)
router.put('/students/:id/data', ...staffOnly, async (req, res) => {
  try {
    const canEdit = await checkDeadline(req.user._id, res);
    if (!canEdit) return;
    const data = await StudentData.findOneAndUpdate(
      { student: req.params.id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!data) return res.status(404).json({ message: 'Student data not found' });
    res.json(data);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Add viva voce
router.post('/students/:id/viva', ...staffOnly, async (req, res) => {
  try {
    const canEdit = await checkDeadline(req.user._id, res);
    if (!canEdit) return;
    const { date, subject, marks, completed } = req.body;
    const data = await StudentData.findOne({ student: req.params.id });
    if (!data) return res.status(404).json({ message: 'Student not found' });
    data.vivaVoce.push({ date, subject, marks, completed, assignedBy: req.user._id });
    await data.save();
    res.json(data);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Upload hall ticket PDF
router.post('/students/:id/hallticket', ...staffOnly, upload.single('pdf'), async (req, res) => {
  try {
    const canEdit = await checkDeadline(req.user._id, res);
    if (!canEdit) return;
    if (!req.file) return res.status(400).json({ message: 'No PDF uploaded' });
    const data = await StudentData.findOneAndUpdate(
      { student: req.params.id },
      { hallTicketPdf: req.file.filename },
      { new: true }
    );
    res.json({ message: 'Hall ticket uploaded', filename: req.file.filename, data });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get deadline for this staff
router.get('/deadline', ...staffOnly, async (req, res) => {
  try {
    const dl = await Deadline.findOne({ staff: req.user._id });
    res.json(dl || { message: 'No deadline set' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
