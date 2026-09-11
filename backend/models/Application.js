const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
    {
        job: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Job",
            required: true
        },

        applicant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Snapshot of applicant details at the time of application
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        coverLetter: {
            type: String,
            trim: true
        },

        resume: {
            type: String,
            required: true,
            trim: true
        },

        status: {
            type: String,
            enum: [
                "applied",
                "shortlisted",
                "rejected",
                "selected",
                "withdrawn"
            ],
            default: "applied"
        },

        appliedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);


// One applicant can apply to a particular job only once
applicationSchema.index(
    {
        applicant: 1,
        job: 1
    },
    {
        unique: true
    }
);


// Useful for recruiter applicant queries
applicationSchema.index({
    job: 1,
    status: 1
});


module.exports = mongoose.model(
    "Application",
    applicationSchema
);