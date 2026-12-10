// /api/appointments - pre-registration, invites, walk-ins and approvals
const express = require('express');
const Appointment = require('../models/Appointment');
const Visitor = require('../models/Visitor');
const User = require('../models/User');
const Pass = require('../models/Pass');
const { protect, allowRoles } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { getAppointments } = require('../utils/appointmentQuery');
const { findOrCreateVisitor } = require('../utils/visitorHelper');
const { issuePass } = require('../utils/passHelper');
const { notify } = require('../utils/notify');
const { dateString } = require('../utils/dates');

const router = express.Router();

// GET /api/appointments?status=&search=&from=&to=
router.get('/', protect, async (req, res) => {
  try {
    const list = await getAppointments(req.user, req.query);
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/appointments
//  visitor  -> pre-registration (status = pending, host must approve)
//  employee -> invites a visitor (status = approved)
//  security/admin -> walk-in visitor (approved and pass is issued immediately)
router.post('/', protect, upload.single('photo'), async (req, res) => {
  try {
    const role = req.user.role;
    const { purpose, date, timeSlot } = req.body;

    if (!purpose || !date) {
      return res.status(400).json({ message: 'Purpose and date are required' });
    }

    // do not allow dates in the past
    const today = new Date().toISOString().slice(0, 10);
    if (date < today && role === 'visitor') {
      return res.status(400).json({ message: 'Date cannot be in the past' });
    }

    // find the host
    let hostId = req.body.hostId;
    if (role === 'employee') hostId = req.user._id;
    const host = await User.findById(hostId);
    if (!host || host.role !== 'employee') {
      return res.status(400).json({ message: 'Please select a valid host' });
    }

    // find the visitor
    let visitor;
    let status = 'approved';

    if (role === 'visitor') {
      visitor = await Visitor.findOne({ userId: req.user._id });
      if (!visitor) return res.status(400).json({ message: 'Visitor profile not found' });
      if (req.file) {
        visitor.photo = req.file.filename;
        await visitor.save();
      }
      status = 'pending';
    } else {
      if (!req.body.name || !req.body.email) {
        return res.status(400).json({ message: 'Visitor name and email are required' });
      }
      const data = { ...req.body };
      if (req.file) data.photo = req.file.filename;
      visitor = await findOrCreateVisitor(data);
    }

    const appointment = await Appointment.create({
      visitor: visitor._id,
      host: host._id,
      purpose: purpose,
      date: new Date(date),
      timeSlot: timeSlot || '',
      status: status,
      createdBy: req.user._id,
    });

    // populate so we can use names in messages and in the pass
    await appointment.populate('visitor');
    await appointment.populate('host', 'name email phone department');

    const when = date + (timeSlot ? ' at ' + timeSlot : '');

    if (role === 'visitor') {
      // ask host for approval
      await notify(
        host,
        'New visitor request',
        `${visitor.name} wants to meet you on ${when} (${purpose}). Please approve or reject it in the system.`
      );
    } else if (role === 'employee') {
      // invite mail to visitor
      await notify(
        visitor,
        'You are invited',
        `${host.name} has invited you on ${when} (${purpose}). Your pass will be issued at the reception.`
      );
    } else {
      // walk-in: issue pass right now and tell the host
      await issuePass(appointment, req.user._id);
      await notify(host, 'Visitor at reception', `${visitor.name} has come to meet you (${purpose}).`);
    }

    res.status(201).json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/appointments/:id/status  { status: 'approved' | 'rejected' | 'cancelled' }
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const appointment = await Appointment.findById(req.params.id)
      .populate('visitor')
      .populate('host', 'name email phone');
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    const role = req.user.role;

    // who is allowed to do what
    if (status === 'cancelled') {
      // visitor cancels own request
      const isOwner = appointment.visitor.userId && String(appointment.visitor.userId) === String(req.user._id);
      if (!(isOwner || role === 'admin')) {
        return res.status(403).json({ message: 'You cannot cancel this appointment' });
      }
    } else {
      // approve / reject -> the host or admin
      const isHost = String(appointment.host._id) === String(req.user._id);
      if (!(isHost || role === 'admin')) {
        return res.status(403).json({ message: 'Only the host can approve or reject' });
      }
    }

    if (appointment.status === 'completed') {
      return res.status(400).json({ message: 'Completed appointment cannot be changed' });
    }

    appointment.status = status;
    await appointment.save();

    // if a pass already exists and the appointment is rejected/cancelled, revoke the pass
    if (status === 'rejected' || status === 'cancelled') {
      await Pass.updateMany({ appointment: appointment._id, status: 'active' }, { status: 'revoked' });
    }

    // tell the visitor
    await notify(
      appointment.visitor,
      'Appointment ' + status,
      `Your visit to ${appointment.host.name} on ${dateString(appointment.date)} is ${status}.`
    );

    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
