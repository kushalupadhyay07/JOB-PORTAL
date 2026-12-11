let mongoose = require("mongoose");
const CompanyRequest = require("../models/CompanyRequest");
const Company = require("../models/Company");
const RecruiterCompanyRequest = require("../models/RecruiterCompanyRequest");
const RecruiterProfile = require("../models/RecruiterProfile");
const BranchRequest = require("../models/BranchRequest");
const Branch = require("../models/Branch");
const User = require("../models/User");
const { createNotification } = require("../services/notificationService");
const Job = require("../models/Job");
const AdminProfile = require("../models/AdminProfile");

const fs = require("fs");
const path = require("path");

const escapeRegExp = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// GET PENDING COMPANY REQUESTS
const getPendingCompanyRequests = async (req, res) => {
  try {
    const requests = await CompanyRequest.find({
      status: "pending",
    })
      .populate("requestedBy", "name email role")
      .sort({
        createdAt: -1,
      });

    res.status(200).json({
      message: "Pending company requests retrieved successfully",
      count: requests.length,
      requests,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};
const approveCompanyRequest = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      message: "Invalid company request ID",
    });
  }

  const session = await mongoose.startSession();

  let approvedRequest;
  let createdCompany;

  try {
    await session.withTransaction(async () => {
      const request = await CompanyRequest.findOne({
        _id: id,
        status: "pending",
      }).session(session);

      if (!request) {
        const error = new Error("Pending company request not found");
        error.statusCode = 404;
        throw error;
      }

      // Check whether a company with the same name already exists
      const existingCompany = await Company.findOne({
        name: {
          $regex: `^${escapeRegExp(request.companyName.trim())}$`,
          $options: "i",
        },
      }).session(session);

      if (existingCompany) {
        const error = new Error("A company with this name already exists");
        error.statusCode = 409;
        throw error;
      }

      // Create company
      const [company] = await Company.create(
        [
          {
            name: request.companyName,
            website: request.website,
            description: request.description,
            industry: request.industry,
            companySize: request.companySize,
            officialDomains: request.officialDomains,
            headquarters: request.proposedLocation || {},
            verificationStatus: "verified",
            createdBy: req.user.userId,
          },
        ],
        { session },
      );

      // Approve request only if it is still pending
      const updatedRequest = await CompanyRequest.findOneAndUpdate(
        {
          _id: id,
          status: "pending",
        },
        {
          $set: {
            status: "approved",
            reviewedBy: req.user.userId,
            reviewedAt: new Date(),
            createdCompany: company._id,
          },
        },
        {
          new: true,
          session,
        },
      );

      if (!updatedRequest) {
        const error = new Error("Company request has already been processed");
        error.statusCode = 409;
        throw error;
      }

      createdCompany = company;
      approvedRequest = updatedRequest;
    });

    // Notification is separate from the approval transaction.
    try {
      const recruiter = await User.findById(approvedRequest.requestedBy).select(
        "name email",
      );

      if (recruiter) {
        await createNotification({
          recipient: recruiter._id,
          email: recruiter.email,
          type: "company_request_approved",
          title: "Company request approved",
          message: `Your request to create "${createdCompany.name}" has been approved. The company is now available on the Job Portal.`,
          relatedCompanyRequest: approvedRequest._id,
          relatedCompany: createdCompany._id,
        });
      }
    } catch (notificationError) {
      console.error(
        "Company approval notification failed:",
        notificationError.message,
      );
    }

    return res.status(200).json({
      message: "Company request approved and company created successfully",
      company: createdCompany,
      request: approvedRequest,
    });
  } catch (error) {
    console.error("Approve company request error:", error);

    return res.status(error.statusCode || 500).json({
      message: error.message || "Server error",
    });
  } finally {
    await session.endSession();
  }
};

const rejectCompanyRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const rejectionReason = req.body?.rejectionReason;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid company request ID",
      });
    }

    if (typeof rejectionReason !== "string" || !rejectionReason.trim()) {
      return res.status(400).json({
        message: "Rejection reason is required",
      });
    }

    const request = await CompanyRequest.findOneAndUpdate(
      {
        _id: id,
        status: "pending",
      },
      {
        $set: {
          status: "rejected",
          rejectionReason: rejectionReason.trim(),
          reviewedBy: req.user.userId,
          reviewedAt: new Date(),
        },
      },
      {
        new: true,
      },
    );

    if (!request) {
      return res.status(404).json({
        message: "Pending company request not found",
      });
    }

    // Send notification safely
    try {
      const recruiter = await User.findById(request.requestedBy).select(
        "name email",
      );

      if (recruiter) {
        await createNotification({
          recipient: recruiter._id,
          email: recruiter.email,
          type: "company_request_rejected",
          title: "Company request rejected",
          message: `Your request to create "${request.companyName}" has been rejected. Reason: ${request.rejectionReason}`,
          relatedCompanyRequest: request._id,
        });
      }
    } catch (notificationError) {
      console.error(
        "Company rejection notification failed:",
        notificationError.message,
      );
    }

    return res.status(200).json({
      message: "Company request rejected successfully",
      request,
    });
  } catch (error) {
    console.error("Reject company request error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};
// GET PENDING RECRUITER-COMPANY REQUESTS
const getPendingRecruiterCompanyRequests = async (req, res) => {
  try {
    const requests = await RecruiterCompanyRequest.find({
      status: "pending",
    })
      .populate("recruiter", "name email role")
      .populate("company", "name logo website verificationStatus")
      .sort({
        createdAt: -1,
      });

    res.status(200).json({
      message: "Pending recruiter company requests retrieved successfully",
      count: requests.length,
      requests,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ==========================================
// VIEW RECRUITER IDENTITY PROOF - ADMIN ONLY
// ==========================================

const getRecruiterCompanyRequestIdentityProof = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Validate request ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid request ID",
      });
    }

    // 2. Find request
    const request =
      await RecruiterCompanyRequest.findById(id).select("identityProof");

    if (!request) {
      return res.status(404).json({
        message: "Recruiter company request not found",
      });
    }

    // 3. Check identity proof
    if (!request.identityProof) {
      return res.status(404).json({
        message: "Identity proof not available",
      });
    }

    // 4. Validate stored filename
    const fileName = path.basename(request.identityProof);

    if (
      fileName !== request.identityProof ||
      !/\.(jpg|jpeg|png|webp)$/i.test(fileName)
    ) {
      return res.status(400).json({
        message: "Invalid identity proof file",
      });
    }

    // 5. Locate private image
    const uploadDir = path.resolve(__dirname, "../uploads/identity-proofs");

    const filePath = path.join(uploadDir, fileName);

    // 6. Verify file exists
    const fileInfo = await fs.promises.stat(filePath);

    if (!fileInfo.isFile()) {
      return res.status(404).json({
        message: "Identity proof image not found",
      });
    }

    // 7. Prevent caching of sensitive document
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");

    // 8. Send image to authorized admin
    return res.sendFile(filePath, (error) => {
      if (error) {
        console.error("Identity proof viewing error:", error.message);

        if (!res.headersSent) {
          res.status(500).json({
            message: "Unable to display identity proof",
          });
        }
      }
    });
  } catch (error) {
    if (error.code === "ENOENT") {
      return res.status(404).json({
        message: "Identity proof image not found",
      });
    }

    console.error("Get identity proof error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

// ==========================================
// APPROVE RECRUITER-COMPANY REQUEST
// TRANSACTION + CONCURRENCY PROTECTION
// ==========================================

const approveRecruiterCompanyRequest = async (req, res) => {
  const { id } = req.params;

  // 1. Validate request ID
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      message: "Invalid request ID",
    });
  }

  const session = await mongoose.startSession();

  let approvedRequest = null;
  let approvedCompanyName = "";

  try {
    // 2. Start MongoDB transaction
    await session.withTransaction(async () => {
      // Find pending request
      const request = await RecruiterCompanyRequest.findOne({
        _id: id,
        status: "pending",
      }).session(session);

      if (!request) {
        const error = new Error("Pending recruiter company request not found");
        error.statusCode = 404;
        throw error;
      }

      // Find target company
      const company = await Company.findById(request.company).session(session);

      if (!company) {
        const error = new Error("Company not found");
        error.statusCode = 404;
        throw error;
      }

      if (company.verificationStatus !== "verified") {
        const error = new Error("Company is not verified");
        error.statusCode = 400;
        throw error;
      }

      // Find recruiter profile
      const recruiterProfile = await RecruiterProfile.findOne({
        user: request.recruiter,
      }).session(session);

      if (!recruiterProfile) {
        const error = new Error("Recruiter profile not found");
        error.statusCode = 404;
        throw error;
      }

      // Support older requests created before requestType was introduced
      const requestType =
        request.requestType || (request.previousCompany ? "change" : "join");

      if (requestType === "join" && recruiterProfile.company) {
        const error = new Error(
          "Recruiter is already associated with a company",
        );
        error.statusCode = 409;
        throw error;
      }

      if (requestType === "change") {
        if (!request.previousCompany) {
          const error = new Error("Previous company reference is missing");
          error.statusCode = 400;
          throw error;
        }

        // Verify the recruiter's current company has not changed
        if (
          String(recruiterProfile.company) !== String(request.previousCompany)
        ) {
          const error = new Error(
            "Recruiter's current company has changed. Please review the request again",
          );
          error.statusCode = 409;
          throw error;
        }

        if (String(request.previousCompany) === String(request.company)) {
          const error = new Error(
            "Previous and requested company cannot be the same",
          );
          error.statusCode = 400;
          throw error;
        }
      }

      // 3. Atomically update recruiter company association
      // This conditional update also protects against simultaneous approvals.
      const profileFilter = {
        _id: recruiterProfile._id,
        user: request.recruiter,
        ...(requestType === "change"
          ? { company: request.previousCompany }
          : {
              $or: [{ company: { $exists: false } }, { company: null }],
            }),
      };

      const updatedProfile = await RecruiterProfile.findOneAndUpdate(
        profileFilter,
        {
          $set: {
            company: request.company,
          },
        },
        {
          new: true,
          runValidators: true,
          session,
        },
      );

      if (!updatedProfile) {
        const error = new Error(
          "Recruiter association was changed by another operation. Please retry",
        );
        error.statusCode = 409;
        throw error;
      }

      // 4. Revoke previous approved company association
      if (requestType === "change") {
        await RecruiterCompanyRequest.updateMany(
          {
            recruiter: request.recruiter,
            company: request.previousCompany,
            status: "approved",
          },
          {
            $set: {
              status: "revoked",
            },
          },
          {
            session,
          },
        );
      }

      // 5. Approve current request
      // Filter ensures only a still-pending request can be approved.
      const updatedRequest = await RecruiterCompanyRequest.findOneAndUpdate(
        {
          _id: request._id,
          status: "pending",
        },
        {
          $set: {
            status: "approved",
            reviewedBy: req.user.userId,
            reviewedAt: new Date(),
            requestType,
          },
        },
        {
          new: true,
          runValidators: true,
          session,
        },
      );

      if (!updatedRequest) {
        const error = new Error(
          "Request has already been processed by another admin",
        );
        error.statusCode = 409;
        throw error;
      }

      approvedRequest = updatedRequest;
      approvedCompanyName = company.name;
    });

    // Transaction has committed successfully at this point.

    // 6. Notify recruiter AFTER transaction
    try {
      const recruiter = await User.findById(approvedRequest.recruiter).select(
        "name email",
      );

      if (recruiter) {
        await createNotification({
          recipient: recruiter._id,
          email: recruiter.email,
          type: "recruiter_company_approved",
          title:
            approvedRequest.requestType === "change"
              ? "Company change approved"
              : "Company association approved",
          message:
            approvedRequest.requestType === "change"
              ? `Your company change request has been approved. You are now associated with "${approvedCompanyName}".`
              : `Your request to join "${approvedCompanyName}" has been approved. You are now associated with this company.`,
          relatedRecruiterCompanyRequest: approvedRequest._id,
          relatedCompany: approvedRequest.company,
        });
      }
    } catch (notificationError) {
      console.error(
        "Recruiter-company approval notification failed:",
        notificationError.message,
      );
    }

    return res.status(200).json({
      message:
        approvedRequest.requestType === "change"
          ? "Company change request approved successfully"
          : "Recruiter company request approved successfully",
      request: approvedRequest,
    });
  } catch (error) {
    console.error("Approve recruiter company request error:", error);

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        message: error.message,
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        message: "A pending company request already exists",
      });
    }

    return res.status(500).json({
      message: "Unable to approve recruiter company request",
    });
  } finally {
    await session.endSession();
  }
};
// REJECT RECRUITER-COMPANY REQUEST
const rejectRecruiterCompanyRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    const request = await RecruiterCompanyRequest.findOne({
      _id: id,
      status: "pending",
    });

    if (!request) {
      return res.status(404).json({
        message: "Pending recruiter company request not found",
      });
    }

    if (!rejectionReason) {
      return res.status(400).json({
        message: "Rejection reason is required",
      });
    }

    // 2. Find company
    const company = await Company.findById(request.company).select("name");

    // 3. Find recruiter
    const recruiter = await User.findById(request.recruiter).select(
      "name email",
    );

    if (!recruiter) {
      return res.status(404).json({
        message: "Recruiter not found",
      });
    }

    request.status = "rejected";
    request.rejectionReason = rejectionReason;
    request.reviewedBy = req.user.userId;
    request.reviewedAt = new Date();

    await request.save();

    // 5. Send notification + email
    try {
      await createNotification({
        recipient: recruiter._id,
        email: recruiter.email,
        type: "recruiter_company_rejected",
        title: "Company association rejected",
        message: `Your request to join "${company?.name || "the requested company"}" has been rejected by the admin.`,
        relatedRecruiterCompanyRequest: request._id,
        ...(company && { relatedCompany: company._id }),
      });
    } catch (notificationError) {
      console.error(
        "Recruiter-company rejection notification failed:",
        notificationError.message,
      );
    }

    res.status(200).json({
      message: "Recruiter company request rejected successfully",
      request,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET PENDING BRANCH REQUESTS
const getPendingBranchRequests = async (req, res) => {
  try {
    const requests = await BranchRequest.find({
      status: "pending",
    })
      .populate("requestedBy", "name email role")
      .populate("company", "name logo website verificationStatus")
      .sort({
        createdAt: -1,
      });

    res.status(200).json({
      message: "Pending branch requests retrieved successfully",
      count: requests.length,
      requests,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

const approveBranchRequest = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      message: "Invalid branch request ID",
    });
  }

  let session;

  try {
    session = await mongoose.startSession();

    let approvedRequest;
    let createdBranch;
    let company;

    await session.withTransaction(async () => {
      const request = await BranchRequest.findOne({
        _id: id,
        status: "pending",
      }).session(session);

      if (!request) {
        const error = new Error("Pending branch request not found");
        error.statusCode = 404;
        throw error;
      }

      company = await Company.findById(request.company).session(session);

      if (!company) {
        const error = new Error("Company not found");
        error.statusCode = 404;
        throw error;
      }

      if (company.verificationStatus !== "verified") {
        const error = new Error("Company is not verified");
        error.statusCode = 400;
        throw error;
      }

      const existingBranch = await Branch.findOne({
        company: request.company,
        name: request.name,
        city: request.city,
      }).session(session);

      if (existingBranch) {
        const error = new Error("This branch already exists for the company");
        error.statusCode = 409;
        throw error;
      }

      const [branch] = await Branch.create(
        [
          {
            company: request.company,
            name: request.name,
            address: request.address,
            city: request.city,
            state: request.state,
            country: request.country,
            geo: request.geo,
            verificationStatus: "verified",
            isActive: true,
          },
        ],
        { session },
      );

      const updatedRequest = await BranchRequest.findOneAndUpdate(
        {
          _id: id,
          status: "pending",
        },
        {
          $set: {
            status: "approved",
            reviewedBy: req.user.userId,
            reviewedAt: new Date(),
            createdBranch: branch._id,
          },
        },
        {
          new: true,
          session,
        },
      );

      if (!updatedRequest) {
        const error = new Error("Branch request has already been processed");
        error.statusCode = 409;
        throw error;
      }

      createdBranch = branch;
      approvedRequest = updatedRequest;
    });

    // Notification after successful transaction
    try {
      const recruiter = await User.findById(approvedRequest.requestedBy).select(
        "name email",
      );

      if (recruiter) {
        await createNotification({
          recipient: recruiter._id,
          email: recruiter.email,
          type: "branch_request_approved",
          title: "Branch request approved",
          message: `Your request for the "${createdBranch.name}" branch of "${company.name}" has been approved. The branch is now available for job postings.`,
          relatedCompany: company._id,
          relatedBranchRequest: approvedRequest._id,
          relatedBranch: createdBranch._id,
        });
      }
    } catch (notificationError) {
      console.error(
        "Branch approval notification failed:",
        notificationError.message,
      );
    }

    return res.status(200).json({
      message: "Branch request approved and branch created successfully",
      request: approvedRequest,
      branch: createdBranch,
    });
  } catch (error) {
    console.error("Approve branch request error:", error);

    return res.status(error.statusCode || 500).json({
      message: error.message || "Server error",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

const rejectBranchRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const rejectionReason = req.body?.rejectionReason;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid branch request ID",
      });
    }

    if (typeof rejectionReason !== "string" || !rejectionReason.trim()) {
      return res.status(400).json({
        message: "Rejection reason is required",
      });
    }

    const request = await BranchRequest.findOneAndUpdate(
      {
        _id: id,
        status: "pending",
      },
      {
        $set: {
          status: "rejected",
          rejectionReason: rejectionReason.trim(),
          reviewedBy: req.user.userId,
          reviewedAt: new Date(),
        },
      },
      {
        new: true,
      },
    );

    if (!request) {
      return res.status(404).json({
        message: "Pending branch request not found",
      });
    }

    // Notification is optional; rejection should remain successful
    try {
      const recruiter = await User.findById(request.requestedBy).select(
        "name email",
      );

      const company = await Company.findById(request.company).select("name");

      if (recruiter) {
        await createNotification({
          recipient: recruiter._id,
          email: recruiter.email,
          type: "branch_request_rejected",
          title: "Branch request rejected",
          message: `Your request for the "${request.name}" branch${company ? ` of "${company.name}"` : ""} has been rejected. Reason: ${request.rejectionReason}`,
          relatedCompany: request.company,
          relatedBranchRequest: request._id,
        });
      }
    } catch (notificationError) {
      console.error(
        "Branch rejection notification failed:",
        notificationError.message,
      );
    }

    return res.status(200).json({
      message: "Branch request rejected successfully",
      request,
    });
  } catch (error) {
    console.error("Reject branch request error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

// GET ALL USERS
const getAllUsers = async (req, res) => {
  try {
    const { role, accountStatus, search } = req.query;

    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);

    const filter = {};

    // Role filter
    if (role) {
      if (!["jobseeker", "recruiter", "admin"].includes(role)) {
        return res.status(400).json({
          message: "Invalid user role",
        });
      }

      filter.role = role;
    }

    // Account status filter
    if (accountStatus) {
      if (!["active", "suspended", "deactivated"].includes(accountStatus)) {
        return res.status(400).json({
          message: "Invalid account status",
        });
      }

      filter.accountStatus = accountStatus;
    }

    // Search by name or email
    if (search && search.trim()) {
      const safeSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: safeSearch, $options: "i" } },
        { email: { $regex: safeSearch, $options: "i" } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select(
          "name email role accountStatus emailVerified authProvider createdAt",
        )
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(), //used to return plain JavaScript objects instead of Mongoose documents

      User.countDocuments(filter),
    ]);

    return res.status(200).json({
      message: "Users fetched successfully",
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      users,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};
// GET USER BY ID
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const user = await User.findById(id).select(
      "name email role accountStatus emailVerified authProvider createdAt updatedAt",
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "User details fetched successfully",
      user,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// UPDATE USER ACCOUNT STATUS
const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { accountStatus } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const allowedStatuses = ["active", "suspended", "deactivated"];

    if (!allowedStatuses.includes(accountStatus)) {
      return res.status(400).json({
        message: "Invalid account status",
      });
    }

    const user = await User.findById(id).select(
      "name email role accountStatus",
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Protect admin accounts from this endpoint
    if (user.role === "admin") {
      return res.status(403).json({
        message: "Admin accounts cannot be modified through this endpoint",
      });
    }

    user.accountStatus = accountStatus;
    await user.save();

    return res.status(200).json({
      message: "User account status updated successfully",
      user,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};
// GET ALL RECRUITERS
const getAllRecruiters = async (req, res) => {
  try {
    const recruiters = await User.find({
      role: "recruiter",
    })
      .select(
        "name email role accountStatus emailVerified authProvider createdAt",
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Recruiters fetched successfully",
      count: recruiters.length,
      recruiters,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET RECRUITER BY ID
const getRecruiterById = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Validate recruiter ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid recruiter ID",
      });
    }

    // 2. Find recruiter
    const recruiter = await User.findOne({
      _id: id,
      role: "recruiter",
    }).select(
      "name email role accountStatus emailVerified authProvider createdAt updatedAt",
    );

    if (!recruiter) {
      return res.status(404).json({
        message: "Recruiter not found",
      });
    }

    // 3. Find recruiter profile and associated company
    const recruiterProfile = await RecruiterProfile.findOne({
      user: recruiter._id,
    }).populate("company", "name logo website industry verificationStatus");

    // 4. Return recruiter details
    return res.status(200).json({
      message: "Recruiter details fetched successfully",
      recruiter,
      profile: recruiterProfile,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET ALL JOBS - ADMIN ONLY
const getAllAdminJobs = async (req, res) => {
  try {
    const {
      search = "",
      status,
      moderationStatus,
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};

    const validStatuses = ["active", "closed", "expired", "deleted"];

    const validModerationStatuses = ["visible", "suspended"];

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid job status",
      });
    }

    if (
      moderationStatus &&
      !validModerationStatuses.includes(moderationStatus)
    ) {
      return res.status(400).json({
        message: "Invalid moderation status",
      });
    }

    if (status) {
      filter.status = status;
    }

    if (moderationStatus) {
      filter.moderationStatus = moderationStatus;
    }

    if (search.trim()) {
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        {
          title: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
        {
          description: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
      ];
    }

    const currentPage = Math.max(1, parseInt(page, 10) || 1);

    const currentLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .populate("recruiter", "name email role accountStatus")
        .populate("company", "name verificationStatus")
        .populate("branch", "name city state")
        .populate("moderatedBy", "name email")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * currentLimit)
        .limit(currentLimit),

      Job.countDocuments(filter),
    ]);

    return res.status(200).json({
      message: "Jobs fetched successfully",
      count: jobs.length,
      pagination: {
        page: currentPage,
        limit: currentLimit,
        total,
        totalPages: Math.ceil(total / currentLimit),
      },
      jobs,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET SINGLE JOB - ADMIN ONLY
const getAdminJobById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid job ID",
      });
    }

    const job = await Job.findById(id)
      .populate("recruiter", "name email role accountStatus")
      .populate("company", "name verificationStatus")
      .populate("branch", "name city state")
      .populate("moderatedBy", "name email");

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    return res.status(200).json({
      message: "Job details fetched successfully",
      job,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// UPDATE JOB MODERATION STATUS - ADMIN ONLY
const updateJobModerationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { moderationStatus, moderationReason } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid job ID",
      });
    }

    if (!["visible", "suspended"].includes(moderationStatus)) {
      return res.status(400).json({
        message: "Moderation status must be visible or suspended",
      });
    }

    if (
      moderationStatus === "suspended" &&
      (!moderationReason || !moderationReason.trim())
    ) {
      return res.status(400).json({
        message: "Suspension reason is required",
      });
    }

    const job = await Job.findById(id);

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    if (job.moderationStatus === moderationStatus) {
      return res.status(400).json({
        message: `Job is already ${moderationStatus}`,
      });
    }

    job.moderationStatus = moderationStatus;
    job.moderationReason =
      moderationStatus === "suspended" ? moderationReason.trim() : undefined;

    job.moderatedBy = req.user.userId;
    job.moderatedAt = new Date();

    await job.save();

    return res.status(200).json({
      message:
        moderationStatus === "suspended"
          ? "Job suspended successfully"
          : "Job made visible successfully",
      job,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};





// GET ADMIN PROFILE
const getAdminProfile = async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await User.findById(userId).select(
      "name email role accountStatus emailVerified authProvider createdAt",
    );

    if (!user || user.role !== "admin") {
      return res.status(404).json({
        message: "Admin not found",
      });
    }

    // Find existing profile or create a new one
    let adminProfile = await AdminProfile.findOne({ user: userId });

    if (!adminProfile) {
      adminProfile = await AdminProfile.create({
        user: userId,
      });
    }
   

    return res.status(200).json({
      message: "Admin profile fetched successfully",
      user,
      profile: adminProfile,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch admin profile",
      error: error.message,
    });
  }
};

// UPDATE ADMIN PROFILE
const updateAdminProfile = async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await User.findById(userId);

    if (!user || user.role !== "admin") {
      return res.status(404).json({
        message: "Admin not found",
      });
    }

    const {
      phone,
      bio,
      location,
    } = req.body;

    // Only allow these profile fields to be updated
    const updateData = {};

    if (phone !== undefined) {
      updateData.phone = phone;
    }

    if (bio !== undefined) {
      updateData.bio = bio;
    }

    if (location !== undefined) {
      if (location.city !== undefined) {
        updateData["location.city"] = location.city;
      }

      if (location.country !== undefined) {
        updateData["location.country"] = location.country;
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        message: "No valid profile fields provided",
      });
    }

    const adminProfile = await AdminProfile.findOneAndUpdate(
      { user: userId },
      { $set: updateData },
      {
        new: true,
        runValidators: true,
        upsert: true,
      },
    );

    return res.status(200).json({
      message: "Admin profile updated successfully",
      profile: adminProfile,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update admin profile",
      error: error.message,
    });
  }
};



module.exports = {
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
  updateAdminProfile,
  getAdminProfile,
};
