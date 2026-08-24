const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const { createJob,getAllJobs, getJobById,updateJob, getMyJobs, deleteJob } = require("../controllers/jobcontroller");

const jobRouter = express.Router();

jobRouter.get("/jobs",  getAllJobs);
jobRouter.get("/jobs/my-jobs", authMiddleware, roleMiddleware("recruiter"), getMyJobs);
jobRouter.get("/jobs/:id", getJobById);

jobRouter.post("/jobs", authMiddleware, roleMiddleware("recruiter"), createJob);


jobRouter.put("/jobs/:id", authMiddleware, roleMiddleware("recruiter"), updateJob);
jobRouter.delete("/jobs/:id", authMiddleware, roleMiddleware("recruiter"), deleteJob);

module.exports = jobRouter;