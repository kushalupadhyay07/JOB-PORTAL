const express = require("express");

const {
    createRecruiterCompanyRequest,
    getMyCompanyRequests
} = require("../controllers/recruiterCompanyRequestController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const recruiterCompanyRequestRouter = express.Router();


// CREATE COMPANY JOIN REQUEST
recruiterCompanyRequestRouter.post(
    "/recruiter-company-requests",
    authMiddleware,
    roleMiddleware("recruiter"),
    createRecruiterCompanyRequest
);


// GET MY COMPANY REQUESTS
recruiterCompanyRequestRouter.get(
    "/recruiter-company-requests",
    authMiddleware,
    roleMiddleware("recruiter"),
    getMyCompanyRequests
);


module.exports = recruiterCompanyRequestRouter;