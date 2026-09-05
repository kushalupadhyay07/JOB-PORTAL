const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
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

        branch: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Branch"
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        skills: {
            type: [String],
            default: []
        },

        jobType: {
            type: String,
            enum: [
                "full-time",
                "part-time",
                "internship",
                "contract"
            ],
            required: true
        },

        workMode: {
            type: String,
            enum: [
                "onsite",
                "hybrid",
                "remote"
            ],
            default: "onsite"
        },

        experience: {
            minYears: {
                type: Number,
                min: 0,
                default: 0
            },

            maxYears: {
                type: Number,
                min: 0
            }
        },

        salary: {
            min: {
                type: Number,
                min: 0
            },

            max: {
                type: Number,
                min: 0
            },

            currency: {
                type: String,
                default: "INR"
            },

            period: {
                type: String,
                enum: [
                    "year",
                    "month"
                ]
            }
        },

        stipend: {
            type: Number,
            min: 0
        },

        internshipDuration: {
            type: String,
            trim: true
        },

        isPaid: {
            type: Boolean
        },

        location: {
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
            },

            geo: {
                type: {
                    type: String,
                    enum: ["Point"]
                },

                coordinates: {
                    type: [Number]
                }
            }
        },

        applicationDeadline: {
            type: Date
        },

        status: {
            type: String,
            enum: [
                "active",
                "closed",
                "expired",
                "deleted"
            ],
            default: "active"
        }
    },
    {
        timestamps: true
    }
);

jobSchema.index({
    "location.geo": "2dsphere"
});

module.exports = mongoose.model("Job", jobSchema);