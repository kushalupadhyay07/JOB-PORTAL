const mongoose = require("mongoose");
const fs = require("fs");

const RecruiterCompanyRequest = require("../models/RecruiterCompanyRequest");
const Company = require("../models/Company");
const User = require("../models/User");
const { createNotification } = require("../services/notificationService");
const RecruiterProfile = require("../models/RecruiterProfile");

const cloudinary = require("../config/cloudinary");
const uploadToCloudinary = require("../utils/cloudinaryUpload.js");

// SEND COMPANY JOIN / CHANGE REQUEST
const createRecruiterCompanyRequest = async (req, res) => {
  let uploadResult = null;
  let requestSaved = false;

  try {
    const { company, workEmail, designation, linkedinProfile } = req.body;

    // 1. Identity proof is mandatory
    if (!req.file) {
      return res.status(400).json({
        message: "Identity proof image is required",
      });
    }

    // 2. Validate company ID
    if (!mongoose.isValidObjectId(company)) {
      return res.status(400).json({
        message: "Invalid company ID",
      });
    }

    // 3. Find company
    const existingCompany = await Company.findById(company);

    if (!existingCompany) {
      return res.status(404).json({
        message: "Company not found",
      });
    }

    // 4. Only verified companies allowed
    if (existingCompany.verificationStatus !== "verified") {
      return res.status(400).json({
        message: "You can only request to join a verified company",
      });
    }

    // 5. Find recruiter profile
    const recruiterProfile = await RecruiterProfile.findOne({
      user: req.user.userId,
    });

    if (!recruiterProfile) {
      return res.status(404).json({
        message: "Recruiter profile not found",
      });
    }

    // 6. Prevent requesting current company
    if (
      recruiterProfile.company &&
      String(recruiterProfile.company) === String(company)
    ) {
      return res.status(400).json({
        message: "You are already associated with this company",
      });
    }

    // 7. Prevent multiple pending requests
    const pendingRequest = await RecruiterCompanyRequest.findOne({
      recruiter: req.user.userId,
      status: "pending",
    });

    if (pendingRequest) {
      return res.status(409).json({
        message: "You already have a pending company request",
      });
    }

    // 8. Check previous approved request
    const approvedRequest = await RecruiterCompanyRequest.findOne({
      recruiter: req.user.userId,
      company,
      status: "approved",
    });

    if (approvedRequest) {
      return res.status(400).json({
        message: "You are already associated with this company",
      });
    }

    // 9. Determine request type
    const requestType = recruiterProfile.company ? "change" : "join";

    // 10. Upload identity proof to Cloudinary
    uploadResult = await uploadToCloudinary(req.file, {
      folder: "jobportal/identityproof",
      resource_type: "image",
    });

    // 11. Create request and save Cloudinary details
    const request = await RecruiterCompanyRequest.create({
      recruiter: req.user.userId,
      company,
      requestType,
      previousCompany: recruiterProfile.company || undefined,
      workEmail,
      designation,
      linkedinProfile,

      identityProof: {
        public_id: uploadResult.public_id,
        url: uploadResult.secure_url,
      },

      status: "pending",
    });

    requestSaved = true;

    // 12. Notify admins safely
    try {
      const admins = await User.find({
        role: "admin",
      }).select("name email");

      const notificationResults = await Promise.allSettled(
        admins.map((admin) =>
          createNotification({
            recipient: admin._id,
            email: admin.email,
            type: "recruiter_company_submitted",
            title: "New recruiter-company association request",
            message:
              "A recruiter has submitted a company association request for admin review.",
            relatedRecruiterCompanyRequest: request._id,
            relatedCompany: request.company,
          }),
        ),
      );

      notificationResults.forEach((result) => {
        if (result.status === "rejected") {
          console.error("Admin notification failed:", result.reason?.message);
        }
      });
    } catch (notificationError) {
      console.error(
        "Admin notification process failed:",
        notificationError.message,
      );
    }

    return res.status(201).json({
      message:
        requestType === "change"
          ? "Company change request submitted successfully"
          : "Company join request submitted successfully",
      request,
    });
  } catch (error) {
    console.error("Create recruiter company request error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "You already have a pending company request",
      });
    }

    return res.status(500).json({
      message: "Server error",
    });
  } finally {
    // 13. Delete Cloudinary image if database save failed
    if (!requestSaved && uploadResult?.public_id) {
      try {
        await cloudinary.uploader.destroy(uploadResult.public_id, {
          resource_type: "image",
        });
      } catch (cleanupError) {
        console.error(
          "Cloudinary identity proof cleanup failed:",
          cleanupError.message,
        );
      }
    }
  }
};

// GET MY COMPANY REQUESTS
const getMyCompanyRequests = async (req, res) => {
  try {
    const requests = await RecruiterCompanyRequest.find({
      recruiter: req.user.userId,
    })
      .populate("company", "name logo website verificationStatus")
      .populate("previousCompany", "name logo website verificationStatus")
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
