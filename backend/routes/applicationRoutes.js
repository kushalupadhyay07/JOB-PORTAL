const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const { applyToJob } = require("../controllers/applicationController");

const applicationRouter = express.Router();

applicationRouter.post(
    "/applications/:jobId",
    authMiddleware,
    roleMiddleware("jobseeker"),
    applyToJob
);

module.exports = applicationRouter;