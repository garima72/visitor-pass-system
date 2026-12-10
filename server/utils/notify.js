
const nodemailer = require('nodemailer');

//  EMAIL
async function sendEmail(to, subject, text) {
  if (!to) return;

  // as i not do email settings it will print in console
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log('\n[EMAIL - not sent, SMTP not configured]');
    console.log('To:', to);
    console.log('Subject:', subject);
    console.log(text, '\n');
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.SMTP_USER,
      to: to,
      subject: subject,
      text: text,
    });
    console.log('Email sent to', to);
  } catch (err) {
    // email failing should not break the whole request
    console.log('Email error:', err.message);
  }
}

// SMS 
async function sendSMS(to, message) {
  if (!to) return;

  if (!process.env.TWILIO_SID || !process.env.TWILIO_TOKEN || !process.env.TWILIO_FROM) {
    console.log('\n[SMS - not sent, Twilio not configured]');
    console.log('To:', to);
    console.log(message, '\n');
    return;
  }
// as i not integratw twilio
  try {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_SID}/Messages.json`;
    const auth = Buffer.from(process.env.TWILIO_SID + ':' + process.env.TWILIO_TOKEN).toString('base64');

    const body = new URLSearchParams({
      To: to,
      From: process.env.TWILIO_FROM,
      Body: message,
    });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: 'Basic ' + auth,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body,
    });

    if (!response.ok) {
      console.log('SMS error:', await response.text());
    } else {
      console.log('SMS sent to', to);
    }
  } catch (err) {
    console.log('SMS error:', err.message);
  }
}

async function notify(person, subject, message) {
  await sendEmail(person.email, subject, message);
  await sendSMS(person.phone, subject + ' - ' + message);
}

module.exports = { sendEmail, sendSMS, notify };
