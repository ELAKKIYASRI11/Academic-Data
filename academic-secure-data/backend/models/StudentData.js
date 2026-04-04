const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  name: String,
  code: String,
  marks: Number,
  extraFields: [{ key: String, value: String }],
}, { _id: false });

const resultSchema = new mongoose.Schema({
  semester: { type: Number, min: 1, max: 8 },
  subjects: [subjectSchema],
  sgpa: { type: Number, default: 0 },
  extraFields: [{ key: String, value: String }],
}, { _id: true });

const vivaSchema = new mongoose.Schema({
  date: Date,
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  completed: { type: Boolean, default: false },
  marks: { type: Number, default: 0 },
  subject: String,
}, { timestamps: true });

const studentDataSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  attendance: { type: Number, default: 0, min: 0, max: 100 },
  cgpa: { type: Number, default: 0 },
  results: [resultSchema],
  vivaVoce: [vivaSchema],
  hallTicketPdf: { type: String, default: '' },
  extraFields: [{ key: String, value: String }],
}, { timestamps: true });

module.exports = mongoose.model('StudentData', studentDataSchema);
