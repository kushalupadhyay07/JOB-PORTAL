const mongoose = require("mongoose");

const recruiterProfileSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },

        phone: {
            type: String,
            trim: true
        },

        profileImage: {
            type: String,
            trim: true
        },

        designation: {
            type: String,
            trim: true
        },

        linkedinProfile: {
            type: String,
            trim: true
        },

        company: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Company"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "RecruiterProfile",
    recruiterProfileSchema
);