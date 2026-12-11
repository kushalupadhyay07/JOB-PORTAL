const express = require("express");

const {
  applyForJob,
  getMyApplications,
  withdrawApplication,
  getJobApplicants,
  updateApplicationStatus,
  getApplicationById,
  getApplicantProfile,
} = require("../controllers/applicationController");

const {
  downloadApplicationResume,
} = require("../controllers/applicationResumeController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const applicationRouter = express.Router();

// APPLY FOR JOB - JOBSEEKER ONLY
applicationRouter.post(
  "/jobs/:jobId/apply",
  authMiddleware,
  roleMiddleware("jobseeker"),
  applyForJob,
);

// GET MY APPLICATIONS - JOBSEEKER ONLY
applicationRouter.get(
  "/applications/my-applications",
  authMiddleware,
  roleMiddleware("jobseeker"),
  getMyApplications,
);

// GET SINGLE APPLICATION
applicationRouter.get(
  "/applications/:applicationId",
  authMiddleware,
  getApplicationById,
);

// GET APPLICANTS OF MY JOB - RECRUITER ONLY
applicationRouter.get(
  "/jobs/:jobId/applicants",
  authMiddleware,
  roleMiddleware("recruiter"),
  getJobApplicants,
);

// WITHDRAW APPLICATION - JOBSEEKER ONLY
applicationRouter.put(
  "/applications/:applicationId/withdraw",
  authMiddleware,
  roleMiddleware("jobseeker"),
  withdrawApplication,
);

// UPDATE APPLICATION STATUS - RECRUITER ONLY
applicationRouter.patch(
  "/applications/:applicationId/status/:newStatus",
  authMiddleware,
  roleMiddleware("recruiter"),
  updateApplicationStatus,
);

// DOWNLOAD APPLICATION RESUME
applicationRouter.get(
  "/:applicationId/resume",
  authMiddleware,
  roleMiddleware("recruiter"),
  downloadApplicationResume,
);

// GET APPLICANT PROFILE - RECRUITER ONLY
applicationRouter.get(
  "/applications/:applicationId/applicant-profile",
  authMiddleware,
  roleMiddleware("recruiter"),
  getApplicantProfile,
);

module.exports = applicationRouter;
