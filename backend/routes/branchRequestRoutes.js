const express = require("express");

const {
    createBranchRequest,
    getMyBranchRequests
} = require("../controllers/branchRequestController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const branchRequestRouter = express.Router();


// CREATE BRANCH REQUEST
branchRequestRouter.post(
    "/branch-requests",
    authMiddleware,
    roleMiddleware("recruiter"),
    createBranchRequest
);


// GET MY BRANCH REQUESTS
branchRequestRouter.get(
    "/branch-requests",
    authMiddleware,
    roleMiddleware("recruiter"),
    getMyBranchRequests
);


module.exports = branchRequestRouter;