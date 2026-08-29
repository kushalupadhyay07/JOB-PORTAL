const express = require("express");

const {
    getMyProfile,
    updateProfile
} = require("../controllers/jobseekerProfileController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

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

module.exports = jobseekerProfileRouter;