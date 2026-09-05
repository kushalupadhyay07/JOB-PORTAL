const express = require("express");

const {
    createBranch,
    getCompanyBranches,
    updateBranch,
    deactivateBranch
} = require("../controllers/branchController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const branchRouter = express.Router();


// CREATE BRANCH - ADMIN ONLY
branchRouter.post(
    "/admin/branches",
    authMiddleware,
    roleMiddleware("admin"),
    createBranch
);


// GET COMPANY BRANCHES - PUBLIC
branchRouter.get(
    "/companies/:companyId/branches",
    getCompanyBranches
);


// UPDATE BRANCH - ADMIN ONLY
branchRouter.put(
    "/admin/branches/:id",
    authMiddleware,
    roleMiddleware("admin"),
    updateBranch
);


// DEACTIVATE BRANCH - ADMIN ONLY
branchRouter.put(
    "/admin/branches/:id/deactivate",
    authMiddleware,
    roleMiddleware("admin"),
    deactivateBranch
);


module.exports = branchRouter;