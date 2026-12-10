// Visitors collection - details and photo of a visitor
const mongoose = require('mongoose');

const visitorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: '' },
    company: { type: String, default: '' },
    idType: { type: String, default: '' }, // Aadhaar, Driving License etc
    idNumber: { type: String, default: '' },
    photo: { type: String, default: '' }, // file name saved in uploads folder
    // if the visitor has a login account, we link it here
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Visitor', visitorSchema);
