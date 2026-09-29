const RecruiterCompanyRequest = require("../models/RecruiterCompanyRequest");
const Company = require("../models/Company");
const User = require("../models/User");
const { createNotification } = require("../services/notificationService");

// SEND COMPANY JOIN REQUEST
const createRecruiterCompanyRequest = async (req, res) => {
  try {
    const { company, workEmail, designation, linkedinProfile, identityProof } =
      req.body;

    // Check company exists
    const existingCompany = await Company.findById(company);

    if (!existingCompany) {
      return res.status(404).json({
        message: "Company not found",
      });
    }

    // Only verified companies can be requested
    if (existingCompany.verificationStatus !== "verified") {
      return res.status(400).json({
        message: "You can only request to join a verified company",
      });
    }

    // Check existing pending request
    const pendingRequest = await RecruiterCompanyRequest.findOne({
      recruiter: req.user.userId,
      company: company,
      status: "pending",
    });

    if (pendingRequest) {
      return res.status(400).json({
        message: "Request is already pending",
      });
    }

    // Check if already approved
    const approvedRequest = await RecruiterCompanyRequest.findOne({
      recruiter: req.user.userId,
      company: company,
      status: "approved",
    });

    if (approvedRequest) {
      return res.status(400).json({
        message: "You are already associated with this company",
      });
    }

    const request = await RecruiterCompanyRequest.create({
      recruiter: req.user.userId,
      company,
      workEmail,
      designation,
      linkedinProfile,
      identityProof,
      status: "pending",
    });

    // Find all admins
    const admins = await User.find({
      role: "admin",
    }).select("name email");

    // Notify every admin
    for (const admin of admins) {
      await createNotification({
        recipient: admin._id,
        email: admin.email,
        type: "recruiter_company_submitted",
        title: "New recruiter-company association request",
        message:
          "A recruiter has submitted a request to associate with a company. Please review the request.",
        relatedRecruiterCompanyRequest: request._id,
        relatedCompany: request.company,
      });
    }

    res.status(201).json({
      message: "Company join request submitted successfully",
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
    const requests = await RecruiterCompanyRequest.find({
      recruiter: req.user.userId,
    })
      .populate("company", "name logo website verificationStatus")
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
  createRecruiterCompanyRequest,
  getMyCompanyRequests,
};
