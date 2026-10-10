let mongoose = require("mongoose");
const CompanyRequest = require("../models/CompanyRequest");
const Company = require("../models/Company");
const RecruiterCompanyRequest = require("../models/RecruiterCompanyRequest");
const RecruiterProfile = require("../models/RecruiterProfile");
const BranchRequest = require("../models/BranchRequest");
const Branch = require("../models/Branch");
const User = require("../models/User");
const { createNotification } = require("../services/notificationService");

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
  try {
    const { id } = req.params;

    const request = await CompanyRequest.findOne({
      _id: id,
      status: "pending",
    });

    if (!request) {
      return res.status(404).json({
        message: "Pending company request not found",
      });
    }

    const company = await Company.create({
      name: request.companyName,
      website: request.website,
      description: request.description,
      industry: request.industry,
      companySize: request.companySize,
      officialDomains: request.officialDomains,
      verificationStatus: "verified",
      createdBy: req.user.userId,
    });

    request.status = "approved";
    request.reviewedBy = req.user.userId;
    request.reviewedAt = new Date();
    request.createdCompany = company._id;

    await request.save();

    // Get recruiter who submitted the request
    const recruiter = await User.findById(request.requestedBy).select(
      "name email",
    );

    if (recruiter) {
      await createNotification({
        recipient: recruiter._id,
        email: recruiter.email,
        type: "company_request_approved",
        title: "Company request approved",
        message: `Your request to create "${company.name}" has been approved. The company is now available on the Job Portal.`,
        relatedCompanyRequest: request._id,
        relatedCompany: company._id,
      });
    }

    res.status(200).json({
      message: "Company request approved and company created successfully",
      company,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// REJECT COMPANY REQUEST
const rejectCompanyRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    const request = await CompanyRequest.findOne({
      _id: id,
      status: "pending",
    });

    if (!request) {
      return res.status(404).json({
        message: "Pending company request not found",
      });
    }

    if (!rejectionReason) {
      return res.status(400).json({
        message: "Rejection reason is required",
      });
    }

    request.status = "rejected";
    request.rejectionReason = rejectionReason;
    request.reviewedBy = req.user.userId;
    request.reviewedAt = new Date();

    await request.save();

    // Get recruiter who submitted the request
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

    res.status(200).json({
      message: "Company request rejected successfully",
      request,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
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
// APPROVE RECRUITER-COMPANY REQUEST
const approveRecruiterCompanyRequest = async (req, res) => {
  try {
    const { id } = req.params;

    const request = await RecruiterCompanyRequest.findOne({
      _id: id,
      status: "pending",
    });

    if (!request) {
      return res.status(404).json({
        message: "Pending recruiter company request not found",
      });
    }

    const company = await Company.findById(request.company);

    if (!company) {
      return res.status(404).json({
        message: "Company not found",
      });
    }

    if (company.verificationStatus !== "verified") {
      return res.status(400).json({
        message: "Company is not verified",
      });
    }

    const recruiterProfile = await RecruiterProfile.findOne({
      user: request.recruiter,
    });

    if (!recruiterProfile) {
      return res.status(404).json({
        message: "Recruiter profile not found",
      });
    }

    if (recruiterProfile.company) {
      return res.status(400).json({
        message: "Recruiter is already associated with a company",
      });
    }

    // Find recruiter details
    const recruiter = await User.findById(request.recruiter).select(
      "name email",
    );

    if (!recruiter) {
      return res.status(404).json({
        message: "Recruiter not found",
      });
    }

    // Link company to recruiter profile
    recruiterProfile.company = request.company;
    await recruiterProfile.save();

    // Update request status
    request.status = "approved";
    request.reviewedBy = req.user.userId;
    request.reviewedAt = new Date();

    await request.save();

    // Send notification + email to recruiter
    try {
      await createNotification({
        recipient: recruiter._id,
        email: recruiter.email,
        type: "recruiter_company_approved",
        title: "Company association approved",
        message: `Your request to join "${company.name}" has been approved. You are now associated with this company.`,
        relatedRecruiterCompanyRequest: request._id,
        relatedCompany: company._id,
      });
    } catch (notificationError) {
      console.error(
        "Recruiter-company approval notification failed:",
        notificationError.message,
      );
    }

    return res.status(200).json({
      message: "Recruiter company request approved successfully",
      request,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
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

// APPROVE BRANCH REQUEST
const approveBranchRequest = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Validate request ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid branch request ID",
      });
    }

    // 2. Find pending branch request
    const request = await BranchRequest.findOne({
      _id: id,
      status: "pending",
    });

    if (!request) {
      return res.status(404).json({
        message: "Pending branch request not found",
      });
    }

    // 3. Find company
    const company = await Company.findById(request.company);

    if (!company) {
      return res.status(404).json({
        message: "Company not found",
      });
    }

    // 4. Check company verification
    if (company.verificationStatus !== "verified") {
      return res.status(400).json({
        message: "Company is not verified",
      });
    }

    // 5. Check whether branch already exists
    const existingBranch = await Branch.findOne({
      company: request.company,
      name: request.name,
      city: request.city,
    });

    if (existingBranch) {
      return res.status(400).json({
        message: "This branch already exists for the company",
      });
    }

    // 6. Create verified branch
    const branch = await Branch.create({
      company: request.company,
      name: request.name,
      address: request.address,
      city: request.city,
      state: request.state,
      country: request.country,
      geo: request.geo,
      verificationStatus: "verified",
      isActive: true,
    });

    // 7. Update branch request
    request.status = "approved";
    request.reviewedBy = req.user.userId;
    request.reviewedAt = new Date();
    request.createdBranch = branch._id;

    await request.save();

    // 8. Find recruiter who submitted the request
    const recruiter = await User.findById(request.requestedBy).select(
      "name email",
    );

    // 9. Send notification + email to recruiter
    if (recruiter) {
      try {
        await createNotification({
          recipient: recruiter._id,
          email: recruiter.email,
          type: "branch_request_approved",
          title: "Branch request approved",
          message: `Your request for the "${branch.name}" branch of "${company.name}" has been approved. The branch is now available for job postings.`,
          relatedCompany: company._id,
          relatedBranchRequest: request._id,
          relatedBranch: branch._id,
        });
      } catch (notificationError) {
        console.error(
          "Branch approval notification failed:",
          notificationError.message,
        );
      }
    }

    // 10. Success response
    return res.status(200).json({
      message: "Branch request approved and branch created successfully",
      request,
      branch,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// REJECT BRANCH REQUEST
const rejectBranchRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    // 1. Validate request ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid branch request ID",
      });
    }

    // 2. Rejection reason required
    if (!rejectionReason || !rejectionReason.trim()) {
      return res.status(400).json({
        message: "Rejection reason is required",
      });
    }

    // 3. Find pending branch request
    const request = await BranchRequest.findOne({
      _id: id,
      status: "pending",
    });

    if (!request) {
      return res.status(404).json({
        message: "Pending branch request not found",
      });
    }

    // 4. Find company
    const company = await Company.findById(request.company).select("name");

    // 5. Find recruiter who submitted the request
    const recruiter = await User.findById(request.requestedBy).select(
      "name email",
    );

    if (!recruiter) {
      return res.status(404).json({
        message: "Recruiter not found",
      });
    }

    // 6. Update request status
    request.status = "rejected";
    request.rejectionReason = rejectionReason.trim();
    request.reviewedBy = req.user.userId;
    request.reviewedAt = new Date();

    await request.save();

    // 7. Send notification + email to recruiter
    try {
      await createNotification({
        recipient: recruiter._id,
        email: recruiter.email,
        type: "branch_request_rejected",
        title: "Branch request rejected",
        message: `Your request for the "${request.name}" branch${company ? ` of "${company.name}"` : ""} has been rejected. Reason: ${request.rejectionReason}`,
        relatedCompany: request.company,
        relatedBranchRequest: request._id,
      });
    } catch (notificationError) {
      console.error(
        "Branch rejection notification failed:",
        notificationError.message,
      );
    }

    // 8. Success response
    return res.status(200).json({
      message: "Branch request rejected successfully",
      request,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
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
      "name email role accountStatus emailVerified authProvider createdAt updatedAt"
    );

    if (!recruiter) {
      return res.status(404).json({
        message: "Recruiter not found",
      });
    }

    // 3. Find recruiter profile and associated company
    const recruiterProfile = await RecruiterProfile.findOne({
      user: recruiter._id,
    }).populate(
      "company",
      "name logo website industry verificationStatus"
    );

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
};
