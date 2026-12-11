const express = require("express");

const {createJob,getMyJobs,updateJob,closeJob,deactivateJob,getJobById,getAllJobs,getCompanyJobs,getNearbyJobs}=require('../controllers/jobcontroller');

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const jobRouter = express.Router();


// CREATE JOB - RECRUITER ONLY
jobRouter.post(
    "/jobs",
    authMiddleware,
    roleMiddleware("recruiter"),
    createJob
);

// GET ALL ACTIVE JOBS
jobRouter.get(
    "/jobs",
    getAllJobs
);

// GET MY JOBS - RECRUITER ONLY
jobRouter.get(
    "/jobs/my-jobs",
    authMiddleware,
    roleMiddleware("recruiter"),
    getMyJobs
);

// GET ALL JOBS OF A COMPANY
jobRouter.get(
    "/companies/:companyId/jobs",
    getCompanyJobs
);

// GET NEARBY JOBS
jobRouter.get(
    "/jobs/nearby",
    authMiddleware,
    roleMiddleware("jobseeker"),
    getNearbyJobs
);


// GET SINGLE JOB
jobRouter.get(
    "/jobs/:id",
    getJobById
);



// UPDATE JOB
jobRouter.put(
    "/jobs/:id",
    authMiddleware,
    roleMiddleware("recruiter"),
    updateJob
);

// CLOSE JOB
jobRouter.put(
    "/jobs/:id/close",
    authMiddleware,
    roleMiddleware("recruiter"),
    closeJob
);


// DEACTIVATE JOB
jobRouter.put(
    "/jobs/:id/deactivate",
    authMiddleware,
    roleMiddleware("recruiter"),
    deactivateJob
);



module.exports = jobRouter;