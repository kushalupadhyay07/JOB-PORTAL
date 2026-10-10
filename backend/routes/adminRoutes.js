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
  rejectBranchRequest,
  getAllUsers,
  getUserById,
  updateUserStatus,
  getAllRecruiters,
  getRecruiterById,
} = require("../controllers/adminController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const adminRouter = express.Router();

// GET PENDING COMPANY REQUESTS
adminRouter.get(
  "/admin/company-requests",
  authMiddleware,
  roleMiddleware("admin"),
  getPendingCompanyRequests,
);

adminRouter.get(
  "/admin/branch-requests",
  authMiddleware,
  roleMiddleware("admin"),
  getPendingBranchRequests,
);

// APPROVE COMPANY REQUEST
adminRouter.put(
  "/admin/company-requests/:id/approve",
  authMiddleware,
  roleMiddleware("admin"),
  approveCompanyRequest,
);

// REJECT COMPANY REQUEST
adminRouter.put(
  "/admin/company-requests/:id/reject",
  authMiddleware,
  roleMiddleware("admin"),
  rejectCompanyRequest,
);

// GET PENDING RECRUITER-COMPANY REQUESTS
adminRouter.get(
  "/admin/recruiter-company-requests",
  authMiddleware,
  roleMiddleware("admin"),
  getPendingRecruiterCompanyRequests,
);

// APPROVE RECRUITER-COMPANY REQUEST
adminRouter.put(
  "/admin/recruiter-company-requests/:id/approve",
  authMiddleware,
  roleMiddleware("admin"),
  approveRecruiterCompanyRequest,
);

// REJECT RECRUITER-COMPANY REQUEST
adminRouter.put(
  "/admin/recruiter-company-requests/:id/reject",
  authMiddleware,
  roleMiddleware("admin"),
  rejectRecruiterCompanyRequest,
);

// ADMIN: Approve branch request
adminRouter.put(
  "/admin/branch-requests/:id/approve",
  authMiddleware,
  roleMiddleware("admin"),
  approveBranchRequest,
);

// ADMIN: Reject branch request
adminRouter.put(
  "/admin/branch-requests/:id/reject",
  authMiddleware,
  roleMiddleware("admin"),
  rejectBranchRequest,
);

// GET ALL USERS
adminRouter.get(
  "/admin/users",
  authMiddleware,
  roleMiddleware("admin"),
  getAllUsers,
);

// GET USER DETAILS
adminRouter.get(
  "/admin/users/:id",
  authMiddleware,
  roleMiddleware("admin"),
  getUserById,
);

// UPDATE USER STATUS
adminRouter.patch(
  "/admin/users/:id/status",
  authMiddleware,
  roleMiddleware("admin"),
  updateUserStatus,
);

adminRouter.get(
  "/admin/recruiters",
  authMiddleware,
  roleMiddleware("admin"),
  getAllRecruiters,
);

// GET RECRUITER DETAILS
adminRouter.get(
  "/admin/recruiters/:id",
  authMiddleware,
  roleMiddleware("admin"),
  getRecruiterById
);

module.exports = adminRouter;
