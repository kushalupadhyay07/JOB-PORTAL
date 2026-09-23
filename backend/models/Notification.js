const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
    {
        recipient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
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

                "company_request_approved",          //pending
                "company_request_rejected",          //pending

                "recruiter_company_approved",        //pending
                "recruiter_company_rejected",          //pending

                "branch_request_approved",           //pending
                "branch_request_rejected"            //pending
            ],
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        message: {
            type: String,
            required: true,
            trim: true
        },

        relatedJob: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Job"
        },

        relatedApplication: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Application"
        },

        relatedInterview: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Interview"
        },

        relatedCompany: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Company"
        },

        relatedBranch: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Branch"
        },

        isRead: {
            type: Boolean,
            default: false
        },

        readAt: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);


// Get a user's notifications efficiently
notificationSchema.index({
    recipient: 1,
    createdAt: -1
});


// Get unread notifications efficiently
notificationSchema.index({
    recipient: 1,
    isRead: 1,
    createdAt: -1
});


module.exports = mongoose.model(
    "Notification",
    notificationSchema
);