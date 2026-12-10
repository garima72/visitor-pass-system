// Users collection - admin, security, employee and visitor accounts
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['admin', 'security', 'employee', 'visitor'],
      default: 'visitor',
    },
    phone: { type: String, default: '' },
    department: { type: String, default: '' }, // used for employees
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
