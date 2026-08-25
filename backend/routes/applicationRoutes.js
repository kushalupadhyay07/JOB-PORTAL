const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const { applyToJob, getMyApplications, getApplicationById, getJobApplicants } = require("../controllers/applicationController");

const applicationRouter = express.Router();


applicationRouter.get(
     "/applications/my-applications",
    authMiddleware,
    roleMiddleware("jobseeker"),
    getMyApplications
);

applicationRouter.get(
    "/applications/job/:jobId",
    authMiddleware,
    roleMiddleware("recruiter"),
    getJobApplicants
);

applicationRouter.get(
    "/applications/:applicationId",
    authMiddleware,
    roleMiddleware("recruiter"),
    getApplicationById
);

applicationRouter.post(
    "/applications/:jobId",
    authMiddleware,
    roleMiddleware("jobseeker"),
    applyToJob
);

module.exports = applicationRouter;