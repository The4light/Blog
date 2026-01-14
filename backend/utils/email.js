// backend/utils/email.js
const nodemailer = require('nodemailer');

// ✅ Reuse transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT, 10) || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  },
  tls: { rejectUnauthorized: false } // for dev/testing
});

// ✅ Helper to build full URL
const getBaseUrl = () => process.env.FRONTEND_URL || 'http://localhost:5173';

exports.sendVerificationEmail = async (to, token) => {
  const url = `${getBaseUrl()}/verify-email?token=${token}`;
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || '"Blog App" <noreply@blogapp.com>',
    to,
    subject: 'Verify your email',
    html: `<p>Hello!</p><p>Please verify your email by clicking below:</p><p><a href="${url}" target="_blank">Verify Email</a></p>`
  });
};

exports.sendPasswordResetEmail = async (to, token) => {
  const url = `${getBaseUrl()}/reset-password?token=${token}`;
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || '"Blog App" <noreply@blogapp.com>',
    to,
    subject: 'Reset your password',
    html: `<p>Hello!</p><p>Click below to reset your password:</p><p><a href="${url}" target="_blank">Reset Password</a></p><p>This link expires in 1 hour.</p>`
  });
};