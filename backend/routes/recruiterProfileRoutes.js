const express = require("express");

const {
    getMyRecruiterProfile,
    updateRecruiterProfile
} = require("../controllers/recruiterProfileController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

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


module.exports = recruiterProfileRouter;