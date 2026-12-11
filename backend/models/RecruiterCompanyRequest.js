const mongoose = require("mongoose");

const recruiterCompanyRequestSchema = new mongoose.Schema(
  {
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    requestType: {
      type: String,
      enum: ["join", "change"],
      default: "join",
      required: true,
    },

    previousCompany: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
    },

    workEmail: {
      type: String,
      trim: true,
      lowercase: true,
    },

    designation: {
      type: String,
      trim: true,
    },

    linkedinProfile: {
      type: String,
      trim: true,
    },

    identityProof: {
      type: String,
      trim: true,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "revoked"],
      default: "pending",
    },

    rejectionReason: {
      type: String,
      trim: true,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    reviewedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

// ==========================================
// PREVENT MULTIPLE PENDING REQUESTS
// ==========================================

recruiterCompanyRequestSchema.index(
  { recruiter: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: "pending",
    },
    name: "unique_pending_recruiter_company_request",
  },
);

module.exports = mongoose.model(
  "RecruiterCompanyRequest",
  recruiterCompanyRequestSchema,
);
