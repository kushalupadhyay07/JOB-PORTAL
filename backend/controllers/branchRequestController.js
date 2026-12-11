const BranchRequest = require("../models/BranchRequest");
const Branch = require("../models/Branch");
const Company = require("../models/Company");
const RecruiterProfile = require("../models/RecruiterProfile");
const User = require("../models/User");
const { createNotification } = require("../services/notificationService");
let mongoose = require("mongoose");

const createBranchRequest = async (req, res) => {
  try {
    const { company, name, address, city, state, country, geo } =
      req.body || {};

    // 1. Validate company ID
    if (!mongoose.isValidObjectId(company)) {
      return res.status(400).json({
        message: "Invalid company ID",
      });
    }

    // 2. Validate required fields
    const requiredFields = {
      name,
      address,
      city,
      state,
      country,
    };

    for (const [field, value] of Object.entries(requiredFields)) {
      if (typeof value !== "string" || !value.trim()) {
        return res.status(400).json({
          message: `${field} is required`,
        });
      }
    }

    // 3. Validate GeoJSON coordinates
    const coordinates = geo?.coordinates;

    if (
      geo?.type !== "Point" ||
      !Array.isArray(coordinates) ||
      coordinates.length !== 2 ||
      !coordinates.every(Number.isFinite) ||
      coordinates[0] < -180 ||
      coordinates[0] > 180 ||
      coordinates[1] < -90 ||
      coordinates[1] > 90
    ) {
      return res.status(400).json({
        message: "Valid GeoJSON coordinates are required [longitude, latitude]",
      });
    }

    // 4. Find recruiter profile
    const recruiterProfile = await RecruiterProfile.findOne({
      user: req.user.userId,
    });

    if (!recruiterProfile) {
      return res.status(404).json({
        message: "Recruiter profile not found",
      });
    }

    // 5. Recruiter must be associated with a company
    if (!recruiterProfile.company) {
      return res.status(403).json({
        message: "You are not associated with any company",
      });
    }

    // 6. Recruiter can request only for associated company
    if (recruiterProfile.company.toString() !== company) {
      return res.status(403).json({
        message: "You can only request a branch for your associated company",
      });
    }

    // 7. Find company
    const existingCompany = await Company.findById(company);

    if (!existingCompany) {
      return res.status(404).json({
        message: "Company not found",
      });
    }

    if (existingCompany.verificationStatus !== "verified") {
      return res.status(400).json({
        message: "Branch can only be requested for a verified company",
      });
    }

    const cleanName = name.trim();
    const cleanCity = city.trim();

    // Escape special regex characters
    const escapeRegExp = (value) =>
      value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const nameRegex = new RegExp(`^${escapeRegExp(cleanName)}$`, "i");

    const cityRegex = new RegExp(`^${escapeRegExp(cleanCity)}$`, "i");

    // 8. Check whether branch already exists
    const existingBranch = await Branch.findOne({
      company,
      name: nameRegex,
      city: cityRegex,
    });

    if (existingBranch) {
      return res.status(409).json({
        message: "This branch already exists for the company",
      });
    }

    // 9. Check pending duplicate request
    const existingRequest = await BranchRequest.findOne({
      requestedBy: req.user.userId,
      company,
      name: nameRegex,
      city: cityRegex,
      status: "pending",
    });

    if (existingRequest) {
      return res.status(409).json({
        message: "You already have a pending request for this branch",
      });
    }

    // 10. Create branch request
    const request = await BranchRequest.create({
      requestedBy: req.user.userId,
      company,
      name: cleanName,
      address: address.trim(),
      city: cleanCity,
      state: state.trim(),
      country: country.trim(),
      geo: {
        type: "Point",
        coordinates,
      },
      status: "pending",
    });

    // 11. Notify admins safely
    try {
      const admins = await User.find({
        role: "admin",
      }).select("name email");

      await Promise.allSettled(
        admins.map((admin) =>
          createNotification({
            recipient: admin._id,
            email: admin.email,
            type: "branch_request_submitted",
            title: "New branch request",
            message: `A recruiter has requested a new branch "${request.name}" for "${existingCompany.name}". Please review the request.`,
            relatedCompany: request.company,
            relatedBranchRequest: request._id,
          }),
        ),
      );
    } catch (notificationError) {
      console.error(
        "Branch request notification failed:",
        notificationError.message,
      );
    }

    return res.status(201).json({
      message: "Branch request submitted successfully",
      request,
    });
  } catch (error) {
    console.error("Create branch request error:", error);

    return res.status(500).json({
      message: "Server error",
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
