const mongoose = require('mongoose');

const centreSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  specialization: { type: String, required: true, trim: true },
  contactNumber: { type: String, required: true, trim: true },
  address: { type: String, required: true, trim: true },
  verifiedByAdmin: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('CounsellingCentre', centreSchema);