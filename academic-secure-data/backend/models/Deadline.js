const mongoose = require('mongoose');

const deadlineSchema = new mongoose.Schema({
  staff: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  hod: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  department: { type: String, required: true },
  deadline: { type: Date, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Deadline', deadlineSchema);
