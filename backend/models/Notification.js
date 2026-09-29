const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    type: {
      type: String,
      enum: [
        "application_submitted",
        "application_shortlisted",
        "application_rejected",
        "application_selected",
        "application_withdrawn",

        "interview_scheduled",
        "interview_confirmed",
        "interview_rescheduled",
        "interview_cancelled",
        "interview_completed",

        "company_request_submitted",
        "company_request_approved",
        "company_request_rejected",

        "recruiter_company_submitted",
        "recruiter_company_approved",
        "recruiter_company_rejected",

        "branch_request_submitted",
        "branch_request_approved",
        "branch_request_rejected",
      ],
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    relatedJob: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
    },

    relatedApplication: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
    },

    relatedInterview: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Interview",
    },

    relatedCompany: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
    },
    relatedCompanyRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CompanyRequest",
    },

    relatedBranch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
    },

    relatedRecruiterCompanyRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RecruiterCompanyRequest",
    },

    relatedBranchRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BranchRequest",
    },

    isRead: {
      type: Boolean,
      default: false,
    },

    readAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

// Get a user's notifications efficiently
notificationSchema.index({
  recipient: 1,
  createdAt: -1,
});

// Get unread notifications efficiently
notificationSchema.index({
  recipient: 1,
  isRead: 1,
  createdAt: -1,
});

module.exports = mongoose.model("Notification", notificationSchema);
