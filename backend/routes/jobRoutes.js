const express = require("express");

const {createJob,getMyJobs,updateJob}=require('../controllers/jobcontroller');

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
// GET MY JOBS - RECRUITER ONLY
jobRouter.get(
    "/jobs/my-jobs",
    authMiddleware,
    roleMiddleware("recruiter"),
    getMyJobs
);


// UPDATE JOB
jobRouter.put(
    "/jobs/:id",
    authMiddleware,
    roleMiddleware("recruiter"),
    updateJob
);


module.exports = jobRouter;