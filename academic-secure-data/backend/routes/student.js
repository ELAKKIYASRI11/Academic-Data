const express = require('express');
const router = express.Router();
const path = require('path');
const StudentData = require('../models/StudentData');
const { protect, authorize } = require('../middleware/auth');

const studentOnly = [protect, authorize('student')];

// Get own profile + academic data
router.get('/dashboard', ...studentOnly, async (req, res) => {
  try {
    const data = await StudentData.findOne({ student: req.user._id })
      .populate('student', '-password')
      .populate('vivaVoce.assignedBy', 'name');
    res.json({ user: req.user, studentData: data });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Download hall ticket PDF
router.get('/hallticket/download', ...studentOnly, async (req, res) => {
  try {
    const data = await StudentData.findOne({ student: req.user._id });
    if (!data || !data.hallTicketPdf) return res.status(404).json({ message: 'Hall ticket not found' });
    const filePath = path.join(__dirname, '..', 'uploads', data.hallTicketPdf);
    res.download(filePath);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
