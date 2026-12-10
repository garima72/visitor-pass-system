// Seed script - fills the database with demo data
// Run with:  npm run seed
// WARNING: it deletes the old data of all 5 collections first.
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Visitor = require('./models/Visitor');
const Appointment = require('./models/Appointment');
const Pass = require('./models/Pass');
const CheckLog = require('./models/CheckLog');
const { todayString } = require('./utils/dates');

// helper: date string some days away from today
function dayOffset(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected, clearing old data...');

  await User.deleteMany();
  await Visitor.deleteMany();
  await Appointment.deleteMany();
  await Pass.deleteMany();
  await CheckLog.deleteMany();

  // ----- users -----
  const hash = await bcrypt.hash('password123', 10);

  const admin = await User.create({
    name: 'Admin User', email: 'admin@demo.com', password: hash, role: 'admin', phone: '9000000001',
  });
  const security = await User.create({
    name: 'Ramesh Security', email: 'security@demo.com', password: hash, role: 'security', phone: '9000000002',
  });
  const emp1 = await User.create({
    name: 'Priya Sharma', email: 'priya@demo.com', password: hash, role: 'employee',
    phone: '9000000003', department: 'HR',
  });
  const emp2 = await User.create({
    name: 'Amit Verma', email: 'amit@demo.com', password: hash, role: 'employee',
    phone: '9000000004', department: 'Engineering',
  });
  const visitorUser = await User.create({
    name: 'Rahul Singh', email: 'visitor@demo.com', password: hash, role: 'visitor', phone: '9000000005',
  });

  // ----- visitors -----
  const v1 = await Visitor.create({
    name: 'Rahul Singh', email: 'visitor@demo.com', phone: '9000000005',
    company: 'Infotech Pvt Ltd', idType: 'Aadhaar', idNumber: 'XXXX-XXXX-1234', userId: visitorUser._id,
  });
  const v2 = await Visitor.create({
    name: 'Neha Gupta', email: 'neha@example.com', phone: '9000000006', company: 'Design Studio',
  });
  const v3 = await Visitor.create({
    name: 'Karan Mehta', email: 'karan@example.com', phone: '9000000007', company: 'ABC Suppliers',
  });
  const v4 = await Visitor.create({
    name: 'Sneha Joshi', email: 'sneha@example.com', phone: '9000000008', company: 'College Placement Cell',
  });

  // ----- appointments -----
  // 1. pending request from visitor (host has to approve)
  await Appointment.create({
    visitor: v1._id, host: emp1._id, purpose: 'Interview discussion', date: new Date(dayOffset(2)),
    timeSlot: '11:00', status: 'pending', createdBy: visitorUser._id,
  });

  // 2. approved appointment for today, pass not issued yet
  await Appointment.create({
    visitor: v2._id, host: emp2._id, purpose: 'Project demo', date: new Date(todayString()),
    timeSlot: '14:00', status: 'approved', createdBy: emp2._id,
  });

  // 3. approved today and pass issued (ready to scan)
  const a3 = await Appointment.create({
    visitor: v1._id, host: emp2._id, purpose: 'Meeting about internship', date: new Date(todayString()),
    timeSlot: '12:00', status: 'approved', createdBy: security._id,
  });
  await Pass.create({
    passCode: 'VP-DEMO000001', appointment: a3._id, visitor: v1._id,
    validDate: a3.date, status: 'active', issuedBy: security._id,
  });

  // 4. visitor currently inside the building (checked in)
  const a4 = await Appointment.create({
    visitor: v3._id, host: emp1._id, purpose: 'Supplier meeting', date: new Date(todayString()),
    timeSlot: '10:00', status: 'approved', createdBy: security._id,
  });
  const p4 = await Pass.create({
    passCode: 'VP-DEMO000002', appointment: a4._id, visitor: v3._id,
    validDate: a4.date, status: 'checked_in', issuedBy: security._id,
  });
  await CheckLog.create({
    pass: p4._id, visitor: v3._id, host: emp1._id, type: 'in', scannedBy: security._id,
  });

  // 5. old completed visit (yesterday) with check in and out
  const a5 = await Appointment.create({
    visitor: v4._id, host: emp1._id, purpose: 'Campus hiring talk', date: new Date(dayOffset(-1)),
    timeSlot: '15:00', status: 'completed', createdBy: emp1._id,
  });
  const p5 = await Pass.create({
    passCode: 'VP-DEMO000003', appointment: a5._id, visitor: v4._id,
    validDate: a5.date, status: 'used', issuedBy: security._id,
  });
  await CheckLog.create({ pass: p5._id, visitor: v4._id, host: emp1._id, type: 'in', scannedBy: security._id });
  await CheckLog.create({ pass: p5._id, visitor: v4._id, host: emp1._id, type: 'out', scannedBy: security._id });

  // 6. rejected and future approved
  await Appointment.create({
    visitor: v2._id, host: emp1._id, purpose: 'Sales pitch', date: new Date(dayOffset(-2)),
    timeSlot: '16:00', status: 'rejected', createdBy: security._id,
  });
  await Appointment.create({
    visitor: v3._id, host: emp2._id, purpose: 'Contract signing', date: new Date(dayOffset(3)),
    timeSlot: '10:30', status: 'approved', createdBy: emp2._id,
  });

  console.log('\nDemo data added! Login accounts (password for all: password123)');
  console.log('  Admin    : admin@demo.com');
  console.log('  Security : security@demo.com');
  console.log('  Employee : priya@demo.com   or   amit@demo.com');
  console.log('  Visitor  : visitor@demo.com');
  console.log('\nDemo pass codes to try in the scanner: VP-DEMO000001 (check-in) , VP-DEMO000002 (check-out)');

  await mongoose.disconnect();
}

seed().catch(function (err) {
  console.log('Seed failed:', err.message);
  process.exit(1);
});
