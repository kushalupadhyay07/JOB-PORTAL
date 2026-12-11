const express = require("express");

const {
    createRecruiterCompanyRequest,
    getMyCompanyRequests
} = require("../controllers/recruiterCompanyRequestController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const identityProofUpload = require("../middleware/identityProofUpload");   

const recruiterCompanyRequestRouter = express.Router();



// GET MY COMPANY REQUESTS
recruiterCompanyRequestRouter.get(
    "/recruiter-company-requests",
    authMiddleware,
    roleMiddleware("recruiter"),
    getMyCompanyRequests
);

// CREATE COMPANY JOIN / CHANGE REQUEST
recruiterCompanyRequestRouter.post(
  "/recruiter-company-requests",
  authMiddleware,
  roleMiddleware("recruiter"),
  identityProofUpload.single("identityProof"),
  createRecruiterCompanyRequest
);

module.exports = recruiterCompanyRequestRouter;