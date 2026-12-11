const nodemailer = require("nodemailer");

const emailEnabled = process.env.EMAIL_SERVICE_ENABLED === "true";

const transporter = emailEnabled
  ? nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    })
  : null;

const sendOTPEmail = async (email, otp) => {
  if (!emailEnabled) {
    console.log("Email service is disabled.");
    return;
  }

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Verify your email",
    text: `Your OTP is ${otp}. It is valid for 10 minutes.`,
  });
};

const sendEmail = async (email, subject, message) => {
  if (!emailEnabled) {
    console.log("Email service is disabled.");
    return;
  }

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject,
    text: message,
  });
};

module.exports = {
  sendOTPEmail,
  sendEmail,
};
