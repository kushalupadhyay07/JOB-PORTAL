const JobseekerProfile = require("../models/JobseekerProfile");
const fs = require("fs");
const path = require("path");

const uploadToCloudinary = require("../utils/cloudinaryUpload");
const cloudinary = require("../config/cloudinary");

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
      return res.status(400).json({ message: "Please upload a resume file" });
    }

    const profile = await JobseekerProfile.findOne({
      user: req.user.userId,
    });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const extension = path.extname(req.file.originalname).toLowerCase();

    const result = await uploadToCloudinary(req.file, {
      folder: "jobportal/resume",
      public_id: `resume-${req.user.userId}-${Date.now()}${extension}`,
      resource_type: "raw",
      type: "authenticated",
    });

    profile.resume = result.public_id;

    await profile.save();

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
      return res.status(400).json({ message: "Please upload a profile photo" });
    }

    const profile = await JobseekerProfile.findOne({
      user: req.user.userId,
    });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const result = await uploadToCloudinary(req.file, {
      folder: "jobportal/profileimage",
      public_id: `profile-${req.user.userId}`,
      resource_type: "image",
      overwrite: true,
    });

    profile.profileImage = result.secure_url;

    await profile.save();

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

// const downloadMyResume = async (req, res) => {
//   try {
//     // 1. Get logged-in jobseeker's profile
//     const profile = await JobseekerProfile.findOne({
//       user: req.user.userId,
//     }).select("resume");

//     if (!profile || !profile.resume) {
//       return res.status(404).json({
//         message: "Resume not found. Please upload your resume first.",
//       });
//     }

//     // 2. Validate stored resume path
//     const storedPath = String(profile.resume).replace(/\\/g, "/");

//     const match = storedPath.match(/^\/?uploads\/resumes\/([^/]+)$/);

//     if (!match) {
//       return res.status(400).json({
//         message: "Invalid resume path",
//       });
//     }

//     const fileName = match[1];

//     if (fileName === "." || fileName === "..") {
//       return res.status(400).json({
//         message: "Invalid resume filename",
//       });
//     }

//     // 3. Resolve resume directory and file
//     const resumeRoot = path.resolve(__dirname, "..", "uploads", "resumes");

//     const resumePath = path.resolve(resumeRoot, fileName);

//     // 4. Resolve real paths to prevent symlink-based access outside folder
//     const realRoot = await fs.promises.realpath(resumeRoot);
//     const realFilePath = await fs.promises.realpath(resumePath);

//     const relativePath = path.relative(realRoot, realFilePath);

//     if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
//       return res.status(400).json({
//         message: "Invalid resume path",
//       });
//     }

//     // 5. Verify that it is a file
//     const fileInfo = await fs.promises.stat(realFilePath);

//     if (!fileInfo.isFile()) {
//       return res.status(404).json({
//         message: "Resume file not found",
//       });
//     }

//     // 6. Download resume
//     return res.download(realFilePath, fileName, (error) => {
//       if (error && !res.headersSent) {
//         console.error("My resume download error:", error);

//         return res.status(500).json({
//           message: "Unable to download resume",
//         });
//       }
//     });
//   } catch (error) {
//     if (error.code === "ENOENT") {
//       return res.status(404).json({
//         message: "Resume file not found",
//       });
//     }

//     console.error("Download my resume error:", error);

//     return res.status(500).json({
//       message: "Server error",
//     });
//   }
// };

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

    // 2. Validate stored Cloudinary public_id
    const storedResume = String(profile.resume);

    const allowedExtensions = [".pdf", ".doc", ".docx"];

    const extension = path.extname(storedResume).toLowerCase();

    if (
      !storedResume.startsWith("jobportal/resume/") ||
      !allowedExtensions.includes(extension)
    ) {
      return res.status(400).json({
        message: "Invalid resume reference",
      });
    }

    // 3. Generate secure, time-limited download URL
    const downloadUrl = cloudinary.utils.private_download_url(
      storedResume,
      extension.slice(1),
      {
        resource_type: "raw",
        type: "authenticated",
        attachment: true,
        expires_at: Math.floor(Date.now() / 1000) + 300,
      },
    );

    // 4. Redirect user to Cloudinary download URL
    return res.redirect(downloadUrl);
  } catch (error) {
    console.error("Download my resume error:", error);

    return res.status(500).json({
      message: "Unable to download resume",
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
