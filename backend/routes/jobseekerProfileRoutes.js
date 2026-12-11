const express = require("express");

const {
  getMyProfile,
  updateProfile,
  uploadResume,
  uploadProfileImage,
  downloadMyResume,
} = require("../controllers/jobseekerProfileController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const upload = require("../middleware/upload");
const uploadProfileImageMiddleware = require("../middleware/uploadProfileImage");

const errorMiddleware = require("../middleware/errorMiddleware");

const jobseekerProfileRouter = express.Router();

// GET MY PROFILE
jobseekerProfileRouter.get(
  "/jobseeker/profile",
  authMiddleware,
  roleMiddleware("jobseeker"),
  getMyProfile,
);

// UPDATE MY PROFILE
jobseekerProfileRouter.put(
  "/jobseeker/profile",
  authMiddleware,
  roleMiddleware("jobseeker"),
  updateProfile,
);

// DOWNLOAD MY OWN RESUME
jobseekerProfileRouter.get(
  "/jobseeker/profile/resume",
  authMiddleware,
  roleMiddleware("jobseeker"),
  downloadMyResume,
);

// UPLOAD RESUME
jobseekerProfileRouter.post(
  "/jobseeker/profile/resume",
  authMiddleware,
  roleMiddleware("jobseeker"),
  upload.single("resume"),
  uploadResume,
  errorMiddleware,
);

// UPLOAD PROFILE PHOTO
jobseekerProfileRouter.post(
  "/jobseeker/profile/photo",
  authMiddleware,
  roleMiddleware("jobseeker"),
  uploadProfileImageMiddleware.single("profileImage"),
  uploadProfileImage,
  errorMiddleware,
);

module.exports = jobseekerProfileRouter;
