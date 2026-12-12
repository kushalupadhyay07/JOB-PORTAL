const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const Application = require("../models/Application");
const cloudinary = require("../config/cloudinary");

// // ==========================================
// // DOWNLOAD APPLICATION RESUME
// // RECRUITER - OWN JOB ONLY
// // ==========================================

// const downloadApplicationResume = async (req, res) => {
//   try {
//     const { applicationId } = req.params;

//     // 1. Validate application ID
//     if (!mongoose.isValidObjectId(applicationId)) {
//       return res.status(400).json({
//         message: "Invalid application ID",
//       });
//     }

//     // 2. Find application and associated job recruiter
//     const application = await Application.findById(applicationId).populate(
//       "job",
//       "recruiter",
//     );

//     if (!application) {
//       return res.status(404).json({
//         message: "Application not found",
//       });
//     }

//     if (!application.job) {
//       return res.status(404).json({
//         message: "Associated job not found",
//       });
//     }

//     // 3. Verify recruiter ownership
//     if (String(application.job.recruiter) !== String(req.user.userId)) {
//       return res.status(403).json({
//         message: "You are not authorized to access this resume",
//       });
//     }

//     // 4. Validate stored resume reference
//     if (!application.resume) {
//       return res.status(404).json({
//         message: "Resume not found",
//       });
//     }

//     const storedPath = String(application.resume).replace(/\\/g, "/");

//     // Accept only uploads/resumes/<filename>
//     const resumePathMatch = storedPath.match(/^\/?uploads\/resumes\/([^/]+)$/);

//     if (!resumePathMatch) {
//       return res.status(400).json({
//         message: "Invalid resume path",
//       });
//     }

//     const fileName = resumePathMatch[1];

//     if (fileName === "." || fileName === "..") {
//       return res.status(400).json({
//         message: "Invalid resume filename",
//       });
//     }

//     // 5. Resolve the file strictly inside uploads/resumes
//     const resumeRoot = path.resolve(__dirname, "..", "uploads", "resumes");

//     const resumePath = path.resolve(resumeRoot, fileName);

//     const relativePath = path.relative(resumeRoot, resumePath);

//     if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
//       return res.status(400).json({
//         message: "Invalid resume path",
//       });
//     }

//     // 6. Check file existence
//     const fileInfo = await fs.promises.stat(resumePath);

//     if (!fileInfo.isFile()) {
//       return res.status(404).json({
//         message: "Resume file not found",
//       });
//     }

//     // 7. Download resume
//     return res.download(resumePath, fileName, (error) => {
//       if (error && !res.headersSent) {
//         console.error("Resume download error:", error);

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

//     console.error("Download application resume error:", error);

//     return res.status(500).json({
//       message: "Server error",
//     });
//   }
// };

const downloadApplicationResume = async (req, res) => {
  try {
    const { applicationId } = req.params;

    // 1. Validate application ID
    if (!mongoose.isValidObjectId(applicationId)) {
      return res.status(400).json({
        message: "Invalid application ID",
      });
    }

    // 2. Find application and associated job recruiter
    const application = await Application.findById(applicationId).populate(
      "job",
      "recruiter",
    );

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    if (!application.job) {
      return res.status(404).json({
        message: "Associated job not found",
      });
    }

    // 3. Verify recruiter ownership
    if (String(application.job.recruiter) !== String(req.user.userId)) {
      return res.status(403).json({
        message: "You are not authorized to access this resume",
      });
    }

    // 4. Validate stored resume reference
    if (!application.resume) {
      return res.status(404).json({
        message: "Resume not found",
      });
    }

    const storedResume = String(application.resume);

    const allowedExtensions = [".pdf", ".doc", ".docx"];

    const extension = path.extname(storedResume).toLowerCase();

    // OLD CODE:
    // const resumePattern = /^resume-[a-f\d]{24}-\d+\.(pdf|doc|docx)$/i;

    // NEW CODE: Validate full Cloudinary public_id
    const resumePattern =
      /^jobportal\/resume\/resume-[a-f\d]{24}-\d+\.(pdf|doc|docx)$/i;

    if (
      !resumePattern.test(storedResume) ||
      !allowedExtensions.includes(extension)
    ) {
      return res.status(400).json({
        message: "Invalid resume reference",
      });
    }

    // 5. Generate secure, time-limited download URL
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

    // 6. Redirect recruiter to Cloudinary download URL
    return res.redirect(downloadUrl);
  } catch (error) {
    console.error("Download application resume error:", error);

    return res.status(500).json({
      message: "Unable to download resume",
    });
  }
};

module.exports = {
  downloadApplicationResume,
};
