const BranchRequest = require("../models/BranchRequest");
const Branch = require("../models/Branch");
const Company = require("../models/Company");
const RecruiterProfile = require("../models/RecruiterProfile");
const User = require("../models/User");
const { createNotification } = require("../services/notificationService");

// CREATE BRANCH REQUEST
const createBranchRequest = async (req, res) => {
  try {
    const { company, name, address, city, state, country, geo } = req.body;

    // 1. Check recruiter profile
    const recruiterProfile = await RecruiterProfile.findOne({
      user: req.user.userId,
    });

    if (!recruiterProfile) {
      return res.status(404).json({
        message: "Recruiter profile not found",
      });
    }

    // 2. Recruiter must be associated with a company
    if (!recruiterProfile.company) {
      return res.status(403).json({
        message: "You are not associated with any company",
      });
    }

    // 3. Recruiter can request branch only for his company
    if (recruiterProfile.company.toString() !== company) {
      return res.status(403).json({
        message: "You can only request a branch for your associated company",
      });
    }

    // 4. Check company exists
    const existingCompany = await Company.findById(company);

    if (!existingCompany) {
      return res.status(404).json({
        message: "Company not found",
      });
    }

    // 5. Company must be verified
    if (existingCompany.verificationStatus !== "verified") {
      return res.status(400).json({
        message: "Branch can only be requested for a verified company",
      });
    }

    // 6. Check if branch already exists
    const existingBranch = await Branch.findOne({
      company,
      name: {
        $regex: `^${name}$`,
        $options: "i",
      },
    });

    if (existingBranch) {
      return res.status(400).json({
        message: "This branch already exists",
      });
    }

    // 7. Check existing pending request
    const existingRequest = await BranchRequest.findOne({
      requestedBy: req.user.userId,
      company,
      name: {
        $regex: `^${name}$`,
        $options: "i",
      },
      status: "pending",
    });

    if (existingRequest) {
      return res.status(400).json({
        message: "You already have a pending request for this branch",
      });
    }

    // 8. Create branch request
    const request = await BranchRequest.create({
      requestedBy: req.user.userId,

      company,

      name,
      address,
      city,
      state,
      country,

      geo,

      status: "pending",
    });

    // Find all admins
    const admins = await User.find({
      role: "admin",
    }).select("name email");

    // Notify all admins
    for (const admin of admins) {
      try {
        await createNotification({
          recipient: admin._id,
          email: admin.email,
          type: "branch_request_submitted",
          title: "New branch request",
          message: `A recruiter has requested a new branch "${request.name}" for "${company.name}". Please review the request.`,
          relatedCompany: request.company,
          relatedBranchRequest: request._id,
        });
      } catch (notificationError) {
        console.error(
          "Branch request notification failed:",
          notificationError.message,
        );
      }
    }

    res.status(201).json({
      message: "Branch request submitted successfully",
      request,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET MY BRANCH REQUESTS
const getMyBranchRequests = async (req, res) => {
  try {
    const requests = await BranchRequest.find({
      requestedBy: req.user.userId,
    })
      .populate("company", "name logo website verificationStatus")
      .populate("createdBranch", "name city state verificationStatus isActive")
      .sort({
        createdAt: -1,
      });

    res.status(200).json({
      message: "Branch requests retrieved successfully",
      requests,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  createBranchRequest,
  getMyBranchRequests,
};
