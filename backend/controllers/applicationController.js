const mongoose = require("mongoose");

const Application = require("../models/Application");
const Job = require("../models/Job");
const User = require("../models/User");
const { createNotification } = require("../services/notificationService");

// APPLY FOR JOB
const applyForJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    const { phone, resume, coverLetter } = req.body;

    // 1. Validate Job ID
    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID",
      });
    }

    // 2. Resume is required
    if (!resume) {
      return res.status(400).json({
        message: "Resume is required",
      });
    }

    // 3. Find active job
    const job = await Job.findOne({
      _id: jobId,
      status: "active",
    });

    if (!job) {
      return res.status(404).json({
        message: "Job is not available for application",
      });
    }

    // 4. Check application deadline
    if (
      job.applicationDeadline &&
      new Date(job.applicationDeadline) < new Date()
    ) {
      job.status = "expired";

      await job.save();

      return res.status(400).json({
        message: "Application deadline has passed",
      });
    }

    // 5. Get logged-in user
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // 6. Check if already applied
    const existingApplication = await Application.findOne({
      applicant: req.user.userId,
      job: jobId,
    });

    if (existingApplication) {
      return res.status(400).json({
        message: "You have already applied for this job",
      });
    }

    // 7. Create application
    const application = await Application.create({
      job: jobId,

      applicant: req.user.userId,

      name: user.name,

      email: user.email,

      phone,

      resume,

      coverLetter,

      status: "applied",
    });

    // Notify jobseeker
    await createNotification({
      recipient: user._id,
      email: user.email,
      type: "application_submitted",
      title: "Application submitted",
      message: `Your application for ${job.title} has been submitted successfully.`,
      relatedJob: job._id,
      relatedApplication: application._id,
    });

    const recruiter = await User.findById(job.recruiter);

    if (recruiter) {
      await createNotification({
        recipient: recruiter._id,
        email: recruiter.email,
        type: "application_submitted",
        title: "New job application received",
        message: `${user.name} has applied for your job: ${job.title}.`,
        relatedJob: job._id,
        relatedApplication: application._id,
      });
    }

    res.status(201).json({
      message: "Job application submitted successfully",
      application,
    });
  } catch (error) {
    // Duplicate index protection
    if (error.code === 11000) {
      return res.status(400).json({
        message: "You have already applied for this job",
      });
    }

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET MY APPLICATIONS
const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      applicant: req.user.userId,
    })
      .populate("job", "title jobType workMode status applicationDeadline")
      .populate("job.company", "name logo website verificationStatus")
      .populate("job.branch", "name city state country")
      .sort({
        appliedAt: -1,
      });

    res.status(200).json({
      message: "Applications retrieved successfully",
      count: applications.length,
      applications,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET SINGLE APPLICATION
const getApplicationById = async (req, res) => {
  try {
    const { applicationId } = req.params;

    // 1. Validate application ID
    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        message: "Invalid application ID",
      });
    }

    // 2. Find application
    const application = await Application.findById(applicationId)
      .populate("applicant", "name email role")
      .populate({
        path: "job",
        select:
          "title description jobType workMode status applicationDeadline company branch",
        populate: [
          {
            path: "company",
            select: "name logo website industry verificationStatus",
          },
          {
            path: "branch",
            select: "name address city state country",
          },
        ],
      });

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    // 3. Check access
    const isApplicant =
      application.applicant._id.toString() === req.user.userId;

    const isRecruiter =
      application.job.recruiter?.toString() === req.user.userId;

    if (!isApplicant && !isRecruiter) {
      return res.status(403).json({
        message: "You are not authorized to view this application",
      });
    }

    res.status(200).json({
      message: "Application details retrieved successfully",
      application,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// WITHDRAW APPLICATION
const withdrawApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;

    // 1. Validate Application ID
    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        message: "Invalid application ID",
      });
    }

    // 2. Find only the logged-in user's application
    const application = await Application.findOne({
      _id: applicationId,
      applicant: req.user.userId,
    });

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    // 3. Check current application status
    if (application.status === "withdrawn") {
      return res.status(400).json({
        message: "Application is already withdrawn",
      });
    }

    if (application.status === "rejected") {
      return res.status(400).json({
        message: "Rejected application cannot be withdrawn",
      });
    }

    if (application.status === "selected") {
      return res.status(400).json({
        message: "Selected application cannot be withdrawn",
      });
    }

    // 4. Withdraw application
    application.status = "withdrawn";

    await application.save();

    // Get job details
    const job = await Job.findById(application.job).select("title recruiter");

    // Get recruiter details
    const recruiter = await User.findById(job.recruiter).select("name email");

    if (recruiter) {
      await createNotification({
        recipient: recruiter._id,
        email: recruiter.email,
        type: "application_withdrawn",
        title: "Application withdrawn",
        message: `${application.name} has withdrawn their application for "${job.title}".`,
        relatedJob: job._id,
        relatedApplication: application._id,
      });
    }

    res.status(200).json({
      message: "Application withdrawn successfully",
      application,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};
// GET APPLICANTS FOR MY JOB
const getJobApplicants = async (req, res) => {
  try {
    const { jobId } = req.params;

    // 1. Validate job ID
    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID",
      });
    }

    // 2. Check that this job belongs to logged-in recruiter
    const job = await Job.findOne({
      _id: jobId,
      recruiter: req.user.userId,
    });

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    // 3. Get applications for this job
    const applications = await Application.find({
      job: jobId,
    })
      .populate("applicant", "name email role")
      .sort({
        appliedAt: -1,
      });

    res.status(200).json({
      message: "Job applicants retrieved successfully",
      count: applications.length,
      applications,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// UPDATE APPLICATION STATUS
const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId, newStatus } = req.params;

    // 1. Validate application ID
    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        message: "Invalid application ID",
      });
    }

    // 2. Validate new status
    const allowedStatuses = ["shortlisted", "rejected", "selected"];

    if (!allowedStatuses.includes(newStatus)) {
      return res.status(400).json({
        message: "Invalid application status",
      });
    }

    // 3. Find application
    const application = await Application.findById(applicationId);

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    // 4. Find job and verify recruiter ownership
    const job = await Job.findOne({
      _id: application.job,
      recruiter: req.user.userId,
    });

    if (!job) {
      return res.status(403).json({
        message: "You are not authorized to manage this application",
      });
    }

    // 5. Withdrawn application cannot be processed
    if (application.status === "withdrawn") {
      return res.status(400).json({
        message: "Withdrawn application cannot be processed",
      });
    }

    // 6. Rejected application is final
    if (application.status === "rejected") {
      return res.status(400).json({
        message: "Rejected application cannot be updated",
      });
    }

    // 7. Selected application is final
    if (application.status === "selected") {
      return res.status(400).json({
        message: "Selected application cannot be updated",
      });
    }

    // 8. Validate status transition

    if (newStatus === "shortlisted" && application.status !== "applied") {
      return res.status(400).json({
        message: "Only applied applications can be shortlisted",
      });
    }

    if (newStatus === "selected" && application.status !== "shortlisted") {
      return res.status(400).json({
        message: "Only shortlisted applications can be selected",
      });
    }

    if (
      newStatus === "rejected" &&
      !["applied", "shortlisted"].includes(application.status)
    ) {
      return res.status(400).json({
        message: "Application cannot be rejected in its current state",
      });
    }

    // 9. Update status
    application.status = newStatus;

    await application.save();
    // Get jobseeker details
    const applicant = await User.findById(application.applicant);

    if (applicant) {
      let title;
      let message;

      if (newStatus === "shortlisted") {
        title = "Application shortlisted";

        message = `Your application for "${job.title}" has been shortlisted by the recruiter.`;
      } else if (newStatus === "rejected") {
        title = "Application rejected";

        message = `Your application for "${job.title}" has been rejected by the recruiter.`;
      } else if (newStatus === "selected") {
        title = "Application selected";

        message = `Congratulations! You have been selected for "${job.title}".`;
      }

      await createNotification({
        recipient: applicant._id,
        email: applicant.email,
        type: `application_${newStatus}`,
        title,
        message,
        relatedJob: job._id,
        relatedApplication: application._id,
      });
    }

    res.status(200).json({
      message: `Application ${newStatus} successfully`,
      application,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  applyForJob,
  getMyApplications,
  withdrawApplication,
  getJobApplicants,
  updateApplicationStatus,
  getApplicationById,
};
