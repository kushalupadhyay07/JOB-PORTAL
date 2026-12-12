const RecruiterProfile = require("../models/RecruiterProfile");
const uploadToCloudinary = require("../utils/cloudinaryUpload");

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
            designation,
            linkedinProfile
        } = req.body;

        const profile = await RecruiterProfile.findOneAndUpdate(
            {
                user: req.user.userId
            },
            {
                phone,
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
/*
const uploadRecruiterProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a profile photo",
      });
    }

    const imagePath = `/uploads/profile-images/${req.file.filename}`;

    const profile = await RecruiterProfile.findOneAndUpdate(
      {
        user: req.user.userId,
      },
      {
        profileImage: imagePath,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!profile) {
      return res.status(404).json({
        message: "Recruiter profile not found",
      });
    }

    return res.status(200).json({
      message: "Profile photo uploaded successfully",
      profileImage: profile.profileImage,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};
*/



const uploadRecruiterProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a profile photo",
      });
    }

    // 1. Check recruiter profile
    const profile = await RecruiterProfile.findOne({
      user: req.user.userId,
    });

    if (!profile) {
      return res.status(404).json({
        message: "Recruiter profile not found",
      });
    }

    // 2. Upload image to Cloudinary
    const result = await uploadToCloudinary(req.file, {
      folder: "jobportal/profileimage",
      public_id: `profile-${req.user.userId}`,
      resource_type: "image",
      overwrite: true,
    });

    // 3. Save Cloudinary URL in MongoDB
    profile.profileImage = result.secure_url;

    await profile.save();

    // 4. Send response
    return res.status(200).json({
      message: "Profile photo uploaded successfully",
      profileImage: profile.profileImage,
    });
  } catch (error) {
    console.error("Recruiter profile image upload error:", error);

    return res.status(500).json({
      message: "Unable to upload profile photo",
    });
  }
};


module.exports = {
    getMyRecruiterProfile,
    updateRecruiterProfile,
    uploadRecruiterProfileImage
};