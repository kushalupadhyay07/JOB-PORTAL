const JobseekerProfile = require("../models/JobseekerProfile");
const fs = require("fs");
const path = require("path");

const getMyProfile = async (req, res) => {
  try {
    const profile = await JobseekerProfile.findOne({
      user: req.user.userId,
    }).populate("user", "name email role emailVerified");

    if (!profile) {
      return res.status(404).json({
        message: "Profile not found",
      });
    }

    return res.status(200).json({
      message: "Profile retrieved successfully",
      profile,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

const updateProfile = async (req, res) => {
  try {
    const {
      phone,
      headline,
      about,
      skills,
      location,
      education,
      experience,
      projects,
      socialLinks,
    } = req.body;

    const profile = await JobseekerProfile.findOneAndUpdate(
      {
        user: req.user.userId,
      },
      {
        phone,
        headline,
        about,
        skills,
        location,
        education,
        experience,
        projects,
        socialLinks,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!profile) {
      return res.status(404).json({
        message: "Profile not found",
      });
    }

    return res.status(200).json({
      message: "Profile updated successfully",
      profile,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a resume file",
      });
    }

    const resumePath = `/uploads/resumes/${req.file.filename}`;

    const profile = await JobseekerProfile.findOneAndUpdate(
      {
        user: req.user.userId,
      },
      {
        resume: resumePath,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!profile) {
      return res.status(404).json({
        message: "Profile not found",
      });
    }

    return res.status(200).json({
      message: "Resume uploaded successfully",
      resume: profile.resume,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

const uploadProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a profile photo",
      });
    }

    const imagePath = `/uploads/profile-images/${req.file.filename}`;

    const profile = await JobseekerProfile.findOneAndUpdate(
      {
        user: req.user.userId,
      },
      {
        profileImage: imagePath,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!profile) {
      return res.status(404).json({
        message: "Profile not found",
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

const downloadMyResume = async (req, res) => {
  try {
    // 1. Get logged-in jobseeker's profile
    const profile = await JobseekerProfile.findOne({
      user: req.user.userId,
    }).select("resume");

    if (!profile || !profile.resume) {
      return res.status(404).json({
        message: "Resume not found. Please upload your resume first.",
      });
    }

    // 2. Validate stored resume path
    const storedPath = String(profile.resume).replace(/\\/g, "/");

    const match = storedPath.match(/^\/?uploads\/resumes\/([^/]+)$/);

    if (!match) {
      return res.status(400).json({
        message: "Invalid resume path",
      });
    }

    const fileName = match[1];

    if (fileName === "." || fileName === "..") {
      return res.status(400).json({
        message: "Invalid resume filename",
      });
    }

    // 3. Resolve resume directory and file
    const resumeRoot = path.resolve(__dirname, "..", "uploads", "resumes");

    const resumePath = path.resolve(resumeRoot, fileName);

    // 4. Resolve real paths to prevent symlink-based access outside folder
    const realRoot = await fs.promises.realpath(resumeRoot);
    const realFilePath = await fs.promises.realpath(resumePath);

    const relativePath = path.relative(realRoot, realFilePath);

    if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
      return res.status(400).json({
        message: "Invalid resume path",
      });
    }

    // 5. Verify that it is a file
    const fileInfo = await fs.promises.stat(realFilePath);

    if (!fileInfo.isFile()) {
      return res.status(404).json({
        message: "Resume file not found",
      });
    }

    // 6. Download resume
    return res.download(realFilePath, fileName, (error) => {
      if (error && !res.headersSent) {
        console.error("My resume download error:", error);

        return res.status(500).json({
          message: "Unable to download resume",
        });
      }
    });
  } catch (error) {
    if (error.code === "ENOENT") {
      return res.status(404).json({
        message: "Resume file not found",
      });
    }

    console.error("Download my resume error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

module.exports = {
  getMyProfile,
  updateProfile,
  uploadResume,
  uploadProfileImage,
  downloadMyResume,
};
