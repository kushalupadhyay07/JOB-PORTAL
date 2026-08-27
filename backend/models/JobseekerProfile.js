const mongoose = require("mongoose");

const jobseekerProfileSchema = new mongoose.Schema(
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
            type: String
        },

        headline: {
            type: String,
            trim: true
        },

        about: {
            type: String,
            trim: true
        },

        skills: {
            type: [String],
            default: []
        },

        resume: {
            type: String
        },

       location: {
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

        education: {
            type: String,
            trim: true
        },

        experience: {
            type: String,
            trim: true
        }
    },
    {
        timestamps: true
    }
);

jobseekerProfileSchema.index({
    "location.coordinates": "2dsphere"
});

module.exports = mongoose.model(
    "JobseekerProfile",
    jobseekerProfileSchema
);