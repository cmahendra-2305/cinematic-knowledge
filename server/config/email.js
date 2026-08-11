const nodemailer = require('nodemailer');

const sendEmail = async ({ to, subject, text, html }) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log(`[Email Service Simulation] to: ${to} | subject: ${subject}`);
    console.log(`[Email Body]:\n${text}`);
    return true;
  }

  try {
    const transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    await transporter.sendMail({
      from: `"Mahi Ai Visuals" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html
    });

    console.log(`[Email Sent] Successfully sent email to ${to}`);
    return true;
  } catch (error) {
    console.error(`[Email Error] Failed to send email: ${error.message}`);
    return false;
  }
};

module.exports = sendEmail;
