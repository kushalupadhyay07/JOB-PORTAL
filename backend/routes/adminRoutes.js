const express = require("express");

const {
    getPendingCompanyRequests,
    approveCompanyRequest,
    rejectCompanyRequest,

    getPendingRecruiterCompanyRequests,
    approveRecruiterCompanyRequest,
    rejectRecruiterCompanyRequest,
    
    getPendingBranchRequests,
    approveBranchRequest,
    rejectBranchRequest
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

// GET PENDING RECRUITER-COMPANY REQUESTS
adminRouter.get(
    "/admin/recruiter-company-requests",
    authMiddleware,
    roleMiddleware("admin"),
    getPendingRecruiterCompanyRequests
);


// APPROVE RECRUITER-COMPANY REQUEST
adminRouter.put(
    "/admin/recruiter-company-requests/:id/approve",
    authMiddleware,
    roleMiddleware("admin"),
    approveRecruiterCompanyRequest
);


// REJECT RECRUITER-COMPANY REQUEST
adminRouter.put(
    "/admin/recruiter-company-requests/:id/reject",
    authMiddleware,
    roleMiddleware("admin"),
    rejectRecruiterCompanyRequest
);


module.exports = adminRouter;