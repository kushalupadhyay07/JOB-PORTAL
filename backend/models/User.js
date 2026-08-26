const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String
        },

        role: {
            type: String,
            enum: ["jobseeker", "recruiter", "admin"],
            default: "jobseeker",
            required: true
        },

        emailVerified: {
            type: Boolean,
            default: false
        },

        authProvider: {
            type: String,
            enum: ["local", "google"],
            default: "local"
        },
        otp: {
            type: String
        },

        otpExpiresAt: {
            type: Date
        },

        
    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);

module.exports = User;