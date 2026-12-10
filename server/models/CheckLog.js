// CheckLogs collection - every check-in and check-out scan is saved here
const mongoose = require('mongoose');

const checkLogSchema = new mongoose.Schema(
  {
    pass: { type: mongoose.Schema.Types.ObjectId, ref: 'Pass', required: true },
    visitor: { type: mongoose.Schema.Types.ObjectId, ref: 'Visitor', required: true },
    host: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    type: { type: String, enum: ['in', 'out'], required: true },
    scannedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true } // createdAt = time of scan
);

module.exports = mongoose.model('CheckLog', checkLogSchema);
