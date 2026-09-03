const express = require("express");

const {
    getPendingCompanyRequests,
    approveCompanyRequest,
    rejectCompanyRequest
} = require("../controllers/adminController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const adminRouter = express.Router();


// GET PENDING COMPANY REQUESTS
adminRouter.get(
    "/admin/company-requests",
    authMiddleware,
    roleMiddleware("admin"),
    getPendingCompanyRequests
);
// APPROVE COMPANY REQUEST
adminRouter.put(
    "/admin/company-requests/:id/approve",
    authMiddleware,
    roleMiddleware("admin"),
    approveCompanyRequest
);


// REJECT COMPANY REQUEST
adminRouter.put(
    "/admin/company-requests/:id/reject",
    authMiddleware,
    roleMiddleware("admin"),
    rejectCompanyRequest
);


module.exports = adminRouter;