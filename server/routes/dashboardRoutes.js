// /api/dashboard - numbers for the dashboard and the CSV report
const express = require('express');
const Appointment = require('../models/Appointment');
const Visitor = require('../models/Visitor');
const Pass = require('../models/Pass');
const CheckLog = require('../models/CheckLog');
const { protect, allowRoles } = require('../middleware/auth');
const { getAppointments } = require('../utils/appointmentQuery');
const { toCSV } = require('../utils/csv');
const { todayString, dateString } = require('../utils/dates');

const router = express.Router();

// GET /api/dashboard/stats
router.get('/stats', protect, allowRoles('admin', 'security', 'employee'), async (req, res) => {
  try {
    const isEmployee = req.user.role === 'employee';
    const hostFilter = isEmployee ? { host: req.user._id } : {};

    const today = new Date(todayString()); // midnight (UTC) of today

    const todayAppointments = await Appointment.countDocuments({ ...hostFilter, date: today });
    const pending = await Appointment.countDocuments({ ...hostFilter, status: 'pending' });
    const totalAppointments = await Appointment.countDocuments(hostFilter);

    // visitors who are inside the building now
    let insideNow;
    if (isEmployee) {
      const myAppointments = await Appointment.find({ host: req.user._id }).select('_id');
      insideNow = await Pass.countDocuments({
        status: 'checked_in',
        appointment: { $in: myAppointments.map((a) => a._id) },
      });
    } else {
      insideNow = await Pass.countDocuments({ status: 'checked_in' });
    }

    const totalVisitors = isEmployee ? null : await Visitor.countDocuments();

    // appointments for the last 7 days (for the small bar chart)
    const last7 = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayStr =
        d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const count = await Appointment.countDocuments({ ...hostFilter, date: new Date(dayStr) });
      last7.push({ date: dayStr, count: count });
    }

    // status wise count
    const statuses = ['pending', 'approved', 'rejected', 'completed', 'cancelled'];
    const byStatus = {};
    for (const s of statuses) {
      byStatus[s] = await Appointment.countDocuments({ ...hostFilter, status: s });
    }

    // recent check-ins / check-outs
    const recentLogs = await CheckLog.find(isEmployee ? { host: req.user._id } : {})
      .populate('visitor', 'name')
      .populate('host', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      todayAppointments,
      pending,
      totalAppointments,
      insideNow,
      totalVisitors,
      last7,
      byStatus,
      recentLogs,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/dashboard/report?search=&status=&from=&to=&format=csv
router.get('/report', protect, allowRoles('admin', 'security', 'employee'), async (req, res) => {
  try {
    const list = await getAppointments(req.user, req.query);

    if (req.query.format === 'csv') {
      const rows = list.map((a) => [
        a.visitor ? a.visitor.name : '',
        a.visitor ? a.visitor.email : '',
        a.visitor ? a.visitor.company : '',
        a.host ? a.host.name : '',
        a.purpose,
        dateString(a.date),
        a.timeSlot,
        a.status,
        a.pass ? a.pass.passCode : '',
      ]);
      const csv = toCSV(
        ['Visitor', 'Email', 'Company', 'Host', 'Purpose', 'Date', 'Time', 'Status', 'Pass Code'],
        rows
      );
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="visitor-report.csv"');
      return res.send(csv);
    }

    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
