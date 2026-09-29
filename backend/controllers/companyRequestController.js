const CompanyRequest = require("../models/CompanyRequest");
const Company = require("../models/Company");
const User = require("../models/User");
const { createNotification } = require("../services/notificationService");

// CREATE NEW COMPANY REQUEST
const createCompanyRequest = async (req, res) => {
  try {
    const {
      companyName,
      website,
      description,
      industry,
      companySize,
      officialDomains,
      proposedLocation,
    } = req.body;

    // Check if company already exists
    const existingCompany = await Company.findOne({
      name: {
        $regex: `^${companyName}$`,
        $options: "i",
      },
    });

    if (existingCompany) {
      return res.status(400).json({
        message: "Company already exists. Please select the existing company.",
      });
    }

    // Check if same recruiter already has a pending request
    const existingRequest = await CompanyRequest.findOne({
      requestedBy: req.user.userId,
      companyName: {
        $regex: `^${companyName}$`,
        $options: "i",
      },
      status: "pending",
    });

    if (existingRequest) {
      return res.status(400).json({
        message: "You already have a pending request for this company.",
      });
    }

    const request = await CompanyRequest.create({
      requestedBy: req.user.userId,
      companyName,
      website,
      description,
      industry,
      companySize,
      officialDomains,
      proposedLocation,

      status: "pending",
    });

    const admins = await User.find({
      role: "admin",
    }).select("name email");

    for (const admin of admins) {
      await createNotification({
        recipient: admin._id,
        email: admin.email,
        type: "company_request_submitted",
        title: "New company request",
        message:
          "A recruiter has submitted a new company request for admin review.",
        relatedCompanyRequest: request._id,
      });
    }

    res.status(201).json({
      message: "Company request submitted successfully",
      request,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET MY COMPANY REQUESTS
const getMyCompanyRequests = async (req, res) => {
  try {
    const requests = await CompanyRequest.find({
      requestedBy: req.user.userId,
    })
      .populate("createdCompany", "name logo website verificationStatus")
      .sort({
        createdAt: -1,
      });

    res.status(200).json({
      message: "Company requests retrieved successfully",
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
  createCompanyRequest,
  getMyCompanyRequests,
};
