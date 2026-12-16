const mongoose = require('mongoose');

const moodCheckInSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  stressLevel: { type: Number, min: 1, max: 5, required: true },
  stressorTag: { type: String, required: true, trim: true }
}, { timestamps: true });

module.exports = mongoose.model('MoodCheckIn', moodCheckInSchema);