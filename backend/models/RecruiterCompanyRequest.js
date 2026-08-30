const mongoose = require("mongoose");

const recruiterCompanyRequestSchema = new mongoose.Schema(
    {
        recruiter: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        company: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Company",
            required: true
        },

        workEmail: {
            type: String,
            trim: true,
            lowercase: true
        },

        designation: {
            type: String,
            trim: true
        },

        linkedinProfile: {
            type: String,
            trim: true
        },

        identityProof: {
            type: String,
            trim: true
        },

        status: {
            type: String,
            enum: [
                "pending",
                "approved",
                "rejected",
                "revoked"
            ],
            default: "pending"
        },

        rejectionReason: {
            type: String,
            trim: true
        },

        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        reviewedAt: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "RecruiterCompanyRequest",
    recruiterCompanyRequestSchema
);