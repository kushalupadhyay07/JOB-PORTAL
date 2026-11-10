const JobseekerProfile = require("../models/JobseekerProfile");


// GET MY PROFILE
const getMyProfile = async (req, res) => {

    try {

        const profile = await JobseekerProfile.findOne({
            user: req.user.userId
        }).populate(
            "user",
            "name email role emailVerified"
        );

        if (!profile) {
            return res.status(404).json({
                message: "Profile not found"
            });
        }

        res.status(200).json({
            message: "Profile retrieved successfully",
            profile
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};


// UPDATE MY PROFILE
const updateProfile = async (req, res) => {

    try {

        const {
            phone,
            profileImage,
            headline,
            about,
            skills,
            location,
            education,
            experience
        } = req.body;

        const profile = await JobseekerProfile.findOneAndUpdate(
            {
                user: req.user.userId
            },
            {
                phone,
                profileImage,
                headline,
                about,
                skills,
                resume,
                location,
                education,
                experience
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!profile) {
            return res.status(404).json({
                message: "Profile not found"
            });
        }

        res.status(200).json({
            message: "Profile updated successfully",
            profile
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};

// UPLOAD MY RESUME
const uploadResume = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a resume file"
            });
        }

        const profile = await JobseekerProfile.findOneAndUpdate(
            {
                user: req.user.userId
            },
            {
                resume: req.file.path
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!profile) {
            return res.status(404).json({
                message: "Profile not found"
            });
        }

        return res.status(200).json({
            message: "Resume uploaded successfully",
            resume: profile.resume
        });

    } catch (error) {
        return res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};

module.exports = {
    getMyProfile,
    updateProfile,
    uploadResume
};