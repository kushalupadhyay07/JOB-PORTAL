const mongoose = require("mongoose");

const interviewSchema = new mongoose.Schema(
    {
        application: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Application",
            required: true
        },

        scheduledBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        roundName: {
            type: String,
            required: true,
            trim: true
        },

        interviewType: {
            type: String,
            enum: [
                "online",
                "in-person",
                "phone"
            ],
            required: true
        },

        scheduledAt: {
            type: Date,
            required: true
        },

        duration: {
            type: Number,
            required: true,
            min: 1
        },

        meetingLink: {
            type: String,
            trim: true
        },

        location: {
            type: String,
            trim: true
        },

        notes: {
            type: String,
            trim: true
        },

        status: {
            type: String,
            enum: [
                "scheduled",
                "confirmed",
                "reschedule_requested",
                "completed",
                "cancelled",
                "no_show"
            ],
            default: "scheduled"
        },

        cancellationReason: {
            type: String,
            trim: true
        },

        completedAt: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);


// Useful for finding interviews of an application
interviewSchema.index({
    application: 1,
    status: 1
});


// Useful for upcoming interview queries
interviewSchema.index({
    scheduledAt: 1
});


module.exports = mongoose.model(
    "Interview",
    interviewSchema
);