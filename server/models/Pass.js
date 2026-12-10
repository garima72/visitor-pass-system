// Passes collection - digital pass with a unique code (shown as QR)
const mongoose = require('mongoose');

const passSchema = new mongoose.Schema(
  {
    passCode: { type: String, required: true, unique: true },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true },
    visitor: { type: mongoose.Schema.Types.ObjectId, ref: 'Visitor', required: true },
    validDate: { type: Date, required: true }, // pass works only on this day
    // active -> checked_in -> used   (or revoked by security)
    status: {
      type: String,
      enum: ['active', 'checked_in', 'used', 'revoked'],
      default: 'active',
    },
    issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Pass', passSchema);
