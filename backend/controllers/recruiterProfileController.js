const RecruiterProfile = require("../models/RecruiterProfile");


// GET MY RECRUITER PROFILE
const getMyRecruiterProfile = async (req, res) => {

    try {

        const profile = await RecruiterProfile.findOne({
            user: req.user.userId
        })
        .populate(
            "user",
            "name email role emailVerified"
        )
        .populate(
            "company",
            "name logo website verificationStatus"
        );

        if (!profile) {
            return res.status(404).json({
                message: "Recruiter profile not found"
            });
        }

        res.status(200).json({
            message: "Recruiter profile retrieved successfully",
            profile
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};


// UPDATE MY RECRUITER PROFILE
const updateRecruiterProfile = async (req, res) => {

    try {

        const {
            phone,
            profileImage,
            designation,
            linkedinProfile
        } = req.body;

        const profile = await RecruiterProfile.findOneAndUpdate(
            {
                user: req.user.userId
            },
            {
                phone,
                profileImage,
                designation,
                linkedinProfile
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!profile) {
            return res.status(404).json({
                message: "Recruiter profile not found"
            });
        }

        res.status(200).json({
            message: "Recruiter profile updated successfully",
            profile
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};


module.exports = {
    getMyRecruiterProfile,
    updateRecruiterProfile
};