const Notification = require("../models/Notification");
const { sendEmail } = require("../utils/sendEmail");

const createNotification = async ({
  recipient,
  email,
  type,
  title,
  message,

  relatedJob,
  relatedApplication,
  relatedInterview,

  relatedCompany,
  relatedCompanyRequest,

  relatedRecruiterCompanyRequest,

  relatedBranch,
  relatedBranchRequest,
}) => {
  // 1. Create in-app notification
  const notification = await Notification.create({
    recipient,
    type,
    title,
    message,

    relatedJob,
    relatedApplication,
    relatedInterview,

    relatedCompany,
    relatedCompanyRequest,

    relatedRecruiterCompanyRequest,

    relatedBranch,
    relatedBranchRequest,
  });

  // 2. Send email
  try {
    await sendEmail(email, title, message);
  } catch (error) {
    console.error("Notification email failed:", error.message);
  }

  return notification;
};

module.exports = {
  createNotification,
};
