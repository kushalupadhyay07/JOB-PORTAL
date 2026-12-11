const express = require("express");

const {
    getMyRecruiterProfile,
    updateRecruiterProfile,
    uploadRecruiterProfileImage
} = require("../controllers/recruiterProfileController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const errorMiddleware = require("../middleware/errorMiddleware");
const uploadProfileImageMiddleware = require("../middleware/uploadProfileImage");

const recruiterProfileRouter = express.Router();


// GET MY PROFILE
recruiterProfileRouter.get(
    "/recruiter/profile",
    authMiddleware,
    roleMiddleware("recruiter"),
    getMyRecruiterProfile
);


// UPDATE MY PROFILE
recruiterProfileRouter.put(
    "/recruiter/profile",
    authMiddleware,
    roleMiddleware("recruiter"),
    updateRecruiterProfile
);


recruiterProfileRouter.post(
  "/recruiter/profile/photo",
  authMiddleware,
  roleMiddleware("recruiter"),
  uploadProfileImageMiddleware.single("profileImage"),
  uploadRecruiterProfileImage,
  errorMiddleware
);

module.exports = recruiterProfileRouter;