const nodemailer = require("nodemailer");

// Configure via environment variables. Works with any SMTP provider
// (Gmail app password, SendGrid SMTP, AWS SES SMTP, etc.)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587", 10),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendOtpEmail(toEmail, code, purpose) {
  const subject =
    purpose === "register"
      ? "Verify your Citizen Portal account"
      : "Your Citizen Portal login code";

  const text = `Your one-time verification code is: ${code}\n\nThis code expires in 10 minutes. Do not share it with anyone.`;

  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    // No SMTP configured (e.g. local dev) — log to console instead of failing silently
    console.log(`[DEV MODE - no SMTP configured] OTP for ${toEmail}: ${code}`);
    return;
  }

  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: toEmail,
    subject,
    text,
  });
}

module.exports = { sendOtpEmail };
