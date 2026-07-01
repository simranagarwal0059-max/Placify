require('dotenv').config();
const nodemailer = require('nodemailer');

(async () => {
  try {
    const t = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: process.env.EMAIL_SECURE === 'true',
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });

    await t.verify();
    console.log('SMTP verify OK');

    const info = await t.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      subject: 'SMTP test',
      text: 'This is a test from Campus Network backend',
    });
    console.log('Sent:', info.messageId || info);
  } catch (err) {
    console.error('SMTP test error:', err && err.message ? err.message : err);
    process.exit(1);
  }
})();
