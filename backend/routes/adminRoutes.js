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

  getAllAdminJobs,
  getAdminJobById,
  updateJobModerationStatus,

  getRecruiterCompanyRequestIdentityProof,

  getAdminProfile,
  updateAdminProfile,
} = require("../controllers/adminController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const adminRouter = express.Router();

// Get logged-in admin profile
adminRouter.get(
  "/admin/profile",
  authMiddleware,
  roleMiddleware("admin"),
  getAdminProfile,
);

// GET PENDING COMPANY REQUESTS
adminRouter.get(
  "/admin/company-requests",
  authMiddleware,
  roleMiddleware("admin"),
  getPendingCompanyRequests,
);

// GET ALL JOBS - ADMIN ONLY
adminRouter.get(
  "/admin/jobs",
  authMiddleware,
  roleMiddleware("admin"),
  getAllAdminJobs,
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
  getRecruiterById,
);

// GET SINGLE JOB - ADMIN ONLY
adminRouter.get(
  "/admin/jobs/:id",
  authMiddleware,
  roleMiddleware("admin"),
  getAdminJobById,
);

// SUSPEND / REACTIVATE JOB - ADMIN ONLY
adminRouter.patch(
  "/admin/jobs/:id/moderation-status",
  authMiddleware,
  roleMiddleware("admin"),
  updateJobModerationStatus,
);

// VIEW RECRUITER IDENTITY PROOF - ADMIN ONLY
adminRouter.get(
  "/admin/recruiter-company-requests/:id/identity-proof",
  authMiddleware,
  roleMiddleware("admin"),
  getRecruiterCompanyRequestIdentityProof,
);

// Update logged-in admin profile
adminRouter.patch(
  "/admin/profile",
  authMiddleware,
  roleMiddleware("admin"),
  updateAdminProfile,
);

module.exports = adminRouter;
