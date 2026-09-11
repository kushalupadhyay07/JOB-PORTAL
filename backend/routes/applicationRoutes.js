const express = require("express");

const {
    applyForJob,getMyApplications
} = require("../controllers/applicationController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const applicationRouter = express.Router();


// APPLY FOR JOB - JOBSEEKER ONLY
applicationRouter.post(
    "/jobs/:jobId/apply",
    authMiddleware,
    roleMiddleware("jobseeker"),
    applyForJob
);

// GET MY APPLICATIONS - JOBSEEKER ONLY
applicationRouter.get(
    "/applications/my-applications",
    authMiddleware,
    roleMiddleware("jobseeker"),
    getMyApplications
);

module.exports = applicationRouter;