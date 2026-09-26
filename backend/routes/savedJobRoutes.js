const express = require("express");

const {
  saveJob,
  getMySavedJobs,
  removeSavedJob,
} = require("../controllers/savedJobController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const savedrouter = express.Router();


// Get my saved jobs
savedrouter.get(
  "/",
  authMiddleware,
  roleMiddleware("jobseeker"),
  getMySavedJobs
);


// Save a job
savedrouter.post(
  "/:jobId",
  authMiddleware,
  roleMiddleware("jobseeker"),
  saveJob
);


// Remove saved job
savedrouter.delete(
  "/:jobId",
  authMiddleware,
  roleMiddleware("jobseeker"),
  removeSavedJob
);


module.exports = savedrouter;