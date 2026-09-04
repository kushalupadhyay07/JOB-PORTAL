const express = require("express");

const {
    createCompanyRequest,
    getMyCompanyRequests
} = require("../controllers/companyRequestController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const companyRequestRouter = express.Router();


// CREATE NEW COMPANY REQUEST
companyRequestRouter.post(
    "/company-requests",
    authMiddleware,
    roleMiddleware("recruiter"),
    createCompanyRequest
);


// GET MY COMPANY REQUESTS
companyRequestRouter.get(
    "/company-requests",
    authMiddleware,
    roleMiddleware("recruiter"),
    getMyCompanyRequests
);


module.exports = companyRequestRouter;