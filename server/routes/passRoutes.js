// /api/passes - issue pass, view pass (QR) and download PDF badge
const express = require('express');
const Pass = require('../models/Pass');
const Appointment = require('../models/Appointment');
const Visitor = require('../models/Visitor');
const { protect, allowRoles } = require('../middleware/auth');
const { issuePass, makeQR, sendPassPDF } = require('../utils/passHelper');

const router = express.Router();

// loads a pass with all the details we need
async function loadPass(id) {
  return await Pass.findById(id)
    .populate('visitor')
    .populate({ path: 'appointment', populate: { path: 'host', select: 'name email department' } });
}

// checks if the logged in user is allowed to see this pass
async function canSee(user, pass) {
  if (user.role === 'admin' || user.role === 'security') return true;
  if (user.role === 'employee') return String(pass.appointment.host._id) === String(user._id);
  if (user.role === 'visitor') {
    const visitor = await Visitor.findOne({ userId: user._id });
    return visitor && String(visitor._id) === String(pass.visitor._id);
  }
  return false;
}

// POST /api/passes  { appointmentId }  - security/admin issues a pass
router.post('/', protect, allowRoles('admin', 'security'), async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.body.appointmentId)
      .populate('visitor')
      .populate('host', 'name email phone');

    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    if (appointment.status !== 'approved') {
      return res.status(400).json({ message: 'Only approved appointments can get a pass' });
    }

    const already = await Pass.findOne({ appointment: appointment._id });
    if (already) return res.status(400).json({ message: 'Pass already issued for this appointment' });

    const pass = await issuePass(appointment, req.user._id);
    res.status(201).json(pass);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/passes/:id  - pass details + QR image
router.get('/:id', protect, async (req, res) => {
  try {
    const pass = await loadPass(req.params.id);
    if (!pass) return res.status(404).json({ message: 'Pass not found' });

    if (!(await canSee(req.user, pass))) {
      return res.status(403).json({ message: 'You cannot view this pass' });
    }

    const qr = await makeQR(pass.passCode);
    res.json({ ...pass.toObject(), qr: qr });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/passes/:id/pdf  - PDF badge
router.get('/:id/pdf', protect, async (req, res) => {
  try {
    const pass = await loadPass(req.params.id);
    if (!pass) return res.status(404).json({ message: 'Pass not found' });

    if (!(await canSee(req.user, pass))) {
      return res.status(403).json({ message: 'You cannot view this pass' });
    }

    await sendPassPDF(pass, res);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/passes/:id/revoke - security/admin cancels a pass
router.put('/:id/revoke', protect, allowRoles('admin', 'security'), async (req, res) => {
  try {
    const pass = await Pass.findById(req.params.id);
    if (!pass) return res.status(404).json({ message: 'Pass not found' });
    if (pass.status === 'used') {
      return res.status(400).json({ message: 'Pass is already used' });
    }
    pass.status = 'revoked';
    await pass.save();
    res.json(pass);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
