const express = require("express");

const {
    getMyProfile,
    updateProfile,
    uploadResume
} = require("../controllers/jobseekerProfileController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const upload = require("../middleware/upload");
const errorMiddleware = require("../middleware/errorMiddleware");


const jobseekerProfileRouter = express.Router();


// GET MY PROFILE
jobseekerProfileRouter.get(
    "/jobseeker/profile",
    authMiddleware,
    roleMiddleware("jobseeker"),
    getMyProfile
);


// UPDATE MY PROFILE
jobseekerProfileRouter.put(
    "/jobseeker/profile",
    authMiddleware,
    roleMiddleware("jobseeker"),
    updateProfile
);

// UPLOAD MY RESUME
jobseekerProfileRouter.post(
    "/jobseeker/profile/resume",
    authMiddleware,
    roleMiddleware("jobseeker"),
    upload.single("resume"),
    uploadResume,
    errorMiddleware
);

module.exports = jobseekerProfileRouter;