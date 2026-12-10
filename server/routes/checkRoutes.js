// /api/checks - QR scan for check-in / check-out and the log list
const express = require('express');
const Pass = require('../models/Pass');
const CheckLog = require('../models/CheckLog');
const Appointment = require('../models/Appointment');
const { protect, allowRoles } = require('../middleware/auth');
const { notify } = require('../utils/notify');
const { todayString, dateString } = require('../utils/dates');
const { toCSV } = require('../utils/csv');

const router = express.Router();

// POST /api/checks/scan  { passCode }
// First scan = check-in, second scan = check-out
router.post('/scan', protect, allowRoles('admin', 'security'), async (req, res) => {
  try {
    const passCode = (req.body.passCode || '').trim().toUpperCase();
    if (!passCode) return res.status(400).json({ message: 'Pass code is required' });

    const pass = await Pass.findOne({ passCode: passCode })
      .populate('visitor')
      .populate({ path: 'appointment', populate: { path: 'host', select: 'name email phone' } });

    if (!pass) return res.status(404).json({ message: 'Invalid pass - not found' });

    if (pass.status === 'revoked') {
      return res.status(400).json({ message: 'This pass has been cancelled' });
    }
    if (pass.status === 'used') {
      return res.status(400).json({ message: 'This pass is already used (visitor already checked out)' });
    }
    if (dateString(pass.validDate) !== todayString()) {
      return res
        .status(400)
        .json({ message: 'This pass is valid only on ' + dateString(pass.validDate) });
    }

    let type;
    if (pass.status === 'active') {
      type = 'in';
      pass.status = 'checked_in';
    } else {
      type = 'out';
      pass.status = 'used';
      // visit is over, mark appointment completed
      await Appointment.findByIdAndUpdate(pass.appointment._id, { status: 'completed' });
    }
    await pass.save();

    const log = await CheckLog.create({
      pass: pass._id,
      visitor: pass.visitor._id,
      host: pass.appointment.host._id,
      type: type,
      scannedBy: req.user._id,
    });

    // tell the host when the visitor arrives
    if (type === 'in') {
      await notify(
        pass.appointment.host,
        'Your visitor has arrived',
        `${pass.visitor.name} has checked in at the reception.`
      );
    }

    res.json({
      message: type === 'in' ? 'Checked IN successfully' : 'Checked OUT successfully',
      type: type,
      visitor: pass.visitor,
      host: pass.appointment.host.name,
      time: log.createdAt,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/checks?type=&from=&to=&search=&format=csv
router.get('/', protect, allowRoles('admin', 'security', 'employee'), async (req, res) => {
  try {
    const filter = {};
    if (req.user.role === 'employee') filter.host = req.user._id;
    if (req.query.type) filter.type = req.query.type;

    if (req.query.from || req.query.to) {
      filter.createdAt = {};
      if (req.query.from) filter.createdAt.$gte = new Date(req.query.from + 'T00:00:00');
      if (req.query.to) filter.createdAt.$lte = new Date(req.query.to + 'T23:59:59');
    }

    let logs = await CheckLog.find(filter)
      .populate('visitor', 'name company email photo')
      .populate('host', 'name')
      .populate('scannedBy', 'name')
      .populate('pass', 'passCode')
      .sort({ createdAt: -1 })
      .limit(500);

    if (req.query.search) {
      const s = req.query.search.toLowerCase();
      logs = logs.filter(function (l) {
        return (
          (l.visitor && l.visitor.name.toLowerCase().includes(s)) ||
          (l.host && l.host.name.toLowerCase().includes(s)) ||
          (l.pass && l.pass.passCode.toLowerCase().includes(s))
        );
      });
    }

    if (req.query.format === 'csv') {
      const rows = logs.map((l) => [
        l.visitor ? l.visitor.name : '',
        l.visitor ? l.visitor.company : '',
        l.host ? l.host.name : '',
        l.pass ? l.pass.passCode : '',
        l.type === 'in' ? 'Check-in' : 'Check-out',
        new Date(l.createdAt).toLocaleString(),
        l.scannedBy ? l.scannedBy.name : '',
      ]);
      const csv = toCSV(['Visitor', 'Company', 'Host', 'Pass', 'Action', 'Time', 'Scanned By'], rows);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="check-logs.csv"');
      return res.send(csv);
    }

    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
