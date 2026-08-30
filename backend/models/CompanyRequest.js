const mongoose = require("mongoose");

const companyRequestSchema = new mongoose.Schema(
    {
        requestedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        companyName: {
            type: String,
            required: true,
            trim: true
        },

        website: {
            type: String,
            trim: true
        },

        description: {
            type: String,
            trim: true
        },

        industry: {
            type: String,
            trim: true
        },

        companySize: {
            type: String,
            trim: true
        },

        officialDomains: {
            type: [String],
            default: []
        },

        proposedLocation: {
            address: {
                type: String,
                trim: true
            },

            city: {
                type: String,
                trim: true
            },

            state: {
                type: String,
                trim: true
            },

            country: {
                type: String,
                trim: true
            }
        },

        status: {
            type: String,
            enum: [
                "pending",
                "approved",
                "rejected"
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
        },

        createdCompany: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Company"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "CompanyRequest",
    companyRequestSchema
);