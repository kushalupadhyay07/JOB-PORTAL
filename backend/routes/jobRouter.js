const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const { createJob } = require("../controllers/jobcontroller");

const jobRouter = express.Router();

jobRouter.post("/jobs", authMiddleware, roleMiddleware("recruiter"), createJob);

module.exports = jobRouter;