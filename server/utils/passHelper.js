// Helper functions for passes: creating, QR code and PDF badge
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const QRCode = require('qrcode');
const PDFDocument = require('pdfkit');
const Pass = require('../models/Pass');
const { notify } = require('./notify');
const { dateString } = require('./dates');

// creates a new pass for an approved appointment
// "appointment" must already have visitor and host populated
async function issuePass(appointment, issuedBy) {
  const passCode = 'VP-' + crypto.randomBytes(5).toString('hex').toUpperCase();

  const pass = await Pass.create({
    passCode: passCode,
    appointment: appointment._id,
    visitor: appointment.visitor._id,
    validDate: appointment.date,
    issuedBy: issuedBy,
  });

  // tell the visitor
  const link = (process.env.CLIENT_URL || 'http://localhost:5173') + '/pass/' + pass._id;
  await notify(
    appointment.visitor,
    'Your visitor pass is ready',
    `Hello ${appointment.visitor.name}, your pass ${passCode} for ${dateString(appointment.date)} ` +
      `(meeting ${appointment.host.name}) is ready. Open it here: ${link}`
  );

  return pass;
}

// returns QR image as a data url (base64 png) - the QR contains the pass code
async function makeQR(passCode) {
  return await QRCode.toDataURL(passCode, { width: 300, margin: 1 });
}

// writes a PDF badge into the response
// "pass" must have visitor and appointment populated (appointment.host too)
async function sendPassPDF(pass, res) {
  const doc = new PDFDocument({ size: [300, 440], margin: 20 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="${pass.passCode}.pdf"`);
  doc.pipe(res);

  // blue header
  doc.rect(0, 0, 300, 60).fill('#1d4ed8');
  doc.fillColor('white').fontSize(20).text('VISITOR PASS', 0, 22, { align: 'center' });

  // photo (if the visitor uploaded one)
  let y = 75;
  if (pass.visitor.photo) {
    const photoPath = path.join(__dirname, '..', 'uploads', pass.visitor.photo);
    if (fs.existsSync(photoPath)) {
      try {
        doc.image(photoPath, 110, y, { fit: [80, 80], align: 'center' });
        y += 90;
      } catch (e) {
        // unsupported image type (like webp) - skip photo
      }
    }
  }

  // visitor details
  doc.fillColor('black').fontSize(16).text(pass.visitor.name, 20, y, { align: 'center', width: 260 });
  doc.fontSize(10).fillColor('#555');
  if (pass.visitor.company) {
    doc.text(pass.visitor.company, { align: 'center', width: 260 });
  }
  doc.moveDown(0.5);
  doc.fillColor('black').fontSize(11);
  doc.text('Meeting: ' + pass.appointment.host.name, { align: 'center', width: 260 });
  doc.text('Date: ' + dateString(pass.validDate), { align: 'center', width: 260 });
  doc.moveDown(0.5);

  // QR code
  const qr = await makeQR(pass.passCode);
  const qrBuffer = Buffer.from(qr.split(',')[1], 'base64');
  doc.image(qrBuffer, 90, doc.y, { width: 120 });

  // pass code at the bottom
  doc.fontSize(12).fillColor('black').text(pass.passCode, 20, 400, { align: 'center', width: 260 });

  doc.end();
}

module.exports = { issuePass, makeQR, sendPassPDF };
