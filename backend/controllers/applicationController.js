const mongoose = require("mongoose");

const Application = require("../models/Application");
const Job = require("../models/Job");
const User = require("../models/User");
const JobseekerProfile = require("../models/JobseekerProfile");

const fs = require("fs");
const path = require("path");

const { createNotification } = require("../services/notificationService");

// ==========================================
// SAFE NOTIFICATION HELPER
// ==========================================

const sendNotificationSafely = async (notificationData) => {
  try {
    await createNotification(notificationData);
  } catch (error) {
    // Notification failure should not undo a successful application action.
    console.error("Notification error:", error.message);
  }
};

// ==========================================
// APPLY FOR JOB - JOBSEEKER ONLY
// ==========================================

const applyForJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const { phone: submittedPhone, coverLetter } = req.body || {};

    // 1. Validate Job ID
    if (!mongoose.isValidObjectId(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID",
      });
    }

    // 2. Find Job
    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    // 3. Check Job Availability and Moderation
    if (job.status !== "active" || job.moderationStatus !== "visible") {
      return res.status(400).json({
        message: "This job is not available for applications",
      });
    }

    // 4. Check Application Deadline
    if (
      job.applicationDeadline &&
      new Date(job.applicationDeadline) <= new Date()
    ) {
      job.status = "expired";
      await job.save();

      return res.status(400).json({
        message: "Application deadline has passed",
      });
    }

    // 5. Get Logged-in User
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // 6. Ensure User is an Active Jobseeker
    if (user.role !== "jobseeker") {
      return res.status(403).json({
        message: "Only jobseekers can apply for jobs",
      });
    }

    if (user.accountStatus !== "active") {
      return res.status(403).json({
        message: "Your account is not active",
      });
    }

    // 7. Prevent Applying to Own Job
    if (String(job.recruiter) === String(user._id)) {
      return res.status(403).json({
        message: "You cannot apply for your own job",
      });
    }

    // 8. Check Existing Application
    const existingApplication = await Application.findOne({
      applicant: user._id,
      job: job._id,
    });

    if (existingApplication) {
      return res.status(400).json({
        message: "You have already applied for this job",
      });
    }

    // 9. Get Jobseeker Profile
    const profile = await JobseekerProfile.findOne({
      user: user._id,
    }).select("phone resume");

    if (!profile) {
      return res.status(404).json({
        message: "Please complete your jobseeker profile first",
      });
    }

    // 10. Validate Phone Number
    // If phone is provided by frontend, use it.
    // Otherwise, use the saved profile phone.

    if (
      submittedPhone !== undefined &&
      submittedPhone !== null &&
      typeof submittedPhone !== "string"
    ) {
      return res.status(400).json({
        message: "Invalid phone number",
      });
    }

    const phone =
      submittedPhone === undefined || submittedPhone === null
        ? profile.phone?.trim()
        : submittedPhone.trim();

    if (!phone || phone.length < 7 || phone.length > 20) {
      return res.status(400).json({
        message: "Please provide a valid phone number",
      });
    }

    // 11. Validate Resume
    const storedResume = profile.resume?.trim();

    if (!storedResume) {
      return res.status(400).json({
        message: "Please upload your resume before applying",
      });
    }

    // OLD CODE: Local disk storage resume validation
    /*
    const normalizedPath = storedResume.replace(/\\/g, "/");

    const resumeMatch = normalizedPath.match(/^\/?uploads\/resumes\/([^/]+)$/);

    if (!resumeMatch) {
      return res.status(400).json({
        message: "Invalid resume reference. Please upload your resume again",
      });
    }

    const fileName = resumeMatch[1];

    if (
      fileName === "." ||
      fileName === ".." ||
      path.basename(fileName) !== fileName
    ) {
      return res.status(400).json({
        message: "Invalid resume filename",
      });
    }

    if (!/\.(pdf|doc|docx)$/i.test(fileName)) {
      return res.status(400).json({
        message: "Invalid resume file format",
      });
    }

    const resumeRoot = path.resolve(__dirname, "..", "uploads", "resumes");

    try {
      const realRoot = await fs.promises.realpath(resumeRoot);
      const candidatePath = path.resolve(realRoot, fileName);
      const realFilePath = await fs.promises.realpath(candidatePath);

      const relativePath = path.relative(realRoot, realFilePath);

      if (
        !relativePath ||
        relativePath.startsWith("..") ||
        path.isAbsolute(relativePath)
      ) {
        return res.status(400).json({
          message: "Invalid resume path",
        });
      }

      const fileInfo = await fs.promises.stat(realFilePath);

      if (!fileInfo.isFile()) {
        return res.status(400).json({
          message: "Invalid resume file",
        });
      }
    } catch (fileError) {
      if (fileError.code === "ENOENT") {
        return res.status(400).json({
          message: "Resume file not found. Please upload your resume again",
        });
      }

      throw fileError;
    }

    const resume = `/uploads/resumes/${fileName}`;
    */

    // NEW CODE: Cloudinary resume validation
    const resumeMatch = storedResume.match(
      /^jobportal\/resume\/resume-[a-f\d]{24}-\d+\.(pdf|doc|docx)$/i,
    );

    if (!resumeMatch) {
      return res.status(400).json({
        message: "Invalid resume reference. Please upload your resume again",
      });
    }

    // Store Cloudinary public_id
    const resume = storedResume;

    // 12. Validate Cover Letter
    if (
      coverLetter !== undefined &&
      coverLetter !== null &&
      typeof coverLetter !== "string"
    ) {
      return res.status(400).json({
        message: "Invalid cover letter",
      });
    }

    const cleanCoverLetter = coverLetter?.trim() || "";

    if (cleanCoverLetter.length > 5000) {
      return res.status(400).json({
        message: "Cover letter cannot exceed 5000 characters",
      });
    }

    // 13. Create Application
    const application = await Application.create({
      job: job._id,
      applicant: user._id,

      // Application-time personal details snapshot
      name: user.name,
      email: user.email,
      phone,
      resume,

      coverLetter: cleanCoverLetter,
      status: "applied",
    });

    // 14. Notify Jobseeker
    try {
      await sendNotificationSafely({
        recipient: user._id,
        email: user.email,
        type: "application_submitted",
        title: "Application submitted",
        message: `Your application for ${job.title} has been submitted successfully.`,
        relatedJob: job._id,
        relatedApplication: application._id,
      });
    } catch (notificationError) {
      console.error(
        "Jobseeker application notification error:",
        notificationError,
      );
    }

    // 15. Notify Recruiter
    try {
      const recruiter = await User.findById(job.recruiter).select("name email");

      if (recruiter) {
        await sendNotificationSafely({
          recipient: recruiter._id,
          email: recruiter.email,
          type: "application_submitted",
          title: "New job application received",
          message: `${user.name} has applied for your job: ${job.title}.`,
          relatedJob: job._id,
          relatedApplication: application._id,
        });
      }
    } catch (notificationError) {
      console.error(
        "Recruiter application notification error:",
        notificationError,
      );
    }

    // 16. Success Response
    return res.status(201).json({
      message: "Job application submitted successfully",
      application,
    });
  } catch (error) {
    // Unique index protection against simultaneous duplicate applications
    if (error.code === 11000) {
      return res.status(400).json({
        message: "You have already applied for this job",
      });
    }

    console.error("Apply for job error:", error);

    return res.status(500).json({
      message: "Server error while submitting application",
    });
  }
};

// ==========================================
// GET MY APPLICATIONS - JOBSEEKER ONLY
// ==========================================

const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      applicant: req.user.userId,
    })
      .populate({
        path: "job",
        select:
          "title jobType workMode status applicationDeadline company branch",
        populate: [
          {
            path: "company",
            select: "name logo website verificationStatus",
          },
          {
            path: "branch",
            select: "name city state country",
          },
        ],
      })
      .sort({
        appliedAt: -1,
      });

    return res.status(200).json({
      message: "Applications retrieved successfully",
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get my applications error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

// ==========================================
// GET SINGLE APPLICATION
// ==========================================

const getApplicationById = async (req, res) => {
  try {
    const { applicationId } = req.params;

    // 1. Validate application ID
    if (!mongoose.isValidObjectId(applicationId)) {
      return res.status(400).json({
        message: "Invalid application ID",
      });
    }

    // 2. Find application and populate related data
    const application = await Application.findById(applicationId)
      .populate("applicant", "name email role")
      .populate({
        path: "job",
        select:
          "title description jobType workMode status applicationDeadline recruiter company location branch",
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

    // 3. Handle missing references
    if (!application.applicant || !application.job) {
      return res.status(404).json({
        message: "Associated applicant or job not found",
      });
    }

    // 4. Check access
    const isApplicant =
      String(application.applicant._id) === String(req.user.userId);

    const isRecruiter =
      String(application.job.recruiter) === String(req.user.userId);

    if (!isApplicant && !isRecruiter) {
      return res.status(403).json({
        message: "You are not authorized to view this application",
      });
    }

    return res.status(200).json({
      message: "Application details retrieved successfully",
      application,
    });
  } catch (error) {
    console.error("Get application by ID error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

// ==========================================
// WITHDRAW APPLICATION - JOBSEEKER ONLY
// ==========================================

const withdrawApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;

    // 1. Validate application ID
    if (!mongoose.isValidObjectId(applicationId)) {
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

    // 3. Check current status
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
    // 4. Withdraw application
    application.status = "withdrawn";
    await application.save();

    // 5. Notify recruiter safely
    try {
      const job = await Job.findById(application.job).select("title recruiter");

      if (job) {
        const recruiter = await User.findById(job.recruiter).select(
          "name email",
        );

        if (recruiter) {
          await sendNotificationSafely({
            recipient: recruiter._id,
            email: recruiter.email,
            type: "application_withdrawn",
            title: "Application withdrawn",
            message: `${application.name} has withdrawn their application for "${job.title}".`,
            relatedJob: job._id,
            relatedApplication: application._id,
          });
        }
      }
    } catch (notificationError) {
      console.error(
        "Withdrawal notification process error:",
        notificationError.message,
      );
    }

    return res.status(200).json({
      message: "Application withdrawn successfully",
      application,
    });
  } catch (error) {
    console.error("Withdraw application error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

// ==========================================
// GET APPLICANTS FOR MY JOB - RECRUITER ONLY
// ==========================================

const getJobApplicants = async (req, res) => {
  try {
    const { jobId } = req.params;

    // 1. Validate job ID
    if (!mongoose.isValidObjectId(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID",
      });
    }

    // 2. Verify job ownership
    const job = await Job.findOne({
      _id: jobId,
      recruiter: req.user.userId,
    });

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    // 3. Get applications
    const applications = await Application.find({
      job: jobId,
    })
      .populate("applicant", "name email role")
      .sort({
        appliedAt: -1,
      });

    return res.status(200).json({
      message: "Job applicants retrieved successfully",
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get job applicants error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};
// ==========================================
// UPDATE APPLICATION STATUS - RECRUITER ONLY
// ==========================================

const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId, newStatus } = req.params;

    // 1. Validate application ID
    if (!mongoose.isValidObjectId(applicationId)) {
      return res.status(400).json({
        message: "Invalid application ID",
      });
    }

    // 2. Validate status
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

    // 4. Verify recruiter owns the job
    const job = await Job.findOne({
      _id: application.job,
      recruiter: req.user.userId,
    });

    if (!job) {
      return res.status(403).json({
        message: "You are not authorized to manage this application",
      });
    }

    // 5. Check final / withdrawn states
    if (application.status === "withdrawn") {
      return res.status(400).json({
        message: "Withdrawn application cannot be processed",
      });
    }

    if (application.status === "rejected") {
      return res.status(400).json({
        message: "Rejected application cannot be updated",
      });
    }

    if (application.status === "selected") {
      return res.status(400).json({
        message: "Selected application cannot be updated",
      });
    }

    // 6. Validate status transitions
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

    // 7. Update application status
    application.status = newStatus;
    await application.save();

    // 8. Notify applicant safely
    try {
      const applicant = await User.findById(application.applicant).select(
        "name email",
      );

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

        await sendNotificationSafely({
          recipient: applicant._id,
          email: applicant.email,
          type: `application_${newStatus}`,
          title,
          message,
          relatedJob: job._id,
          relatedApplication: application._id,
        });
      }
    } catch (notificationError) {
      console.error(
        "Application status notification process error:",
        notificationError.message,
      );
    }

    // 9. Success response
    return res.status(200).json({
      message: `Application ${newStatus} successfully`,
      application,
    });
  } catch (error) {
    console.error("Update application status error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

// ==========================================
// GET APPLICANT PROFILE - RECRUITER ONLY
// ==========================================

const getApplicantProfile = async (req, res) => {
  try {
    const { applicationId } = req.params;

    // 1. Validate application ID
    if (!mongoose.isValidObjectId(applicationId)) {
      return res.status(400).json({
        message: "Invalid application ID",
      });
    }

    // 2. Find application
    const application = await Application.findById(applicationId).select(
      "job applicant name email phone resume status appliedAt",
    );

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    // 3. Verify job ownership
    const job = await Job.findOne({
      _id: application.job,
      recruiter: req.user.userId,
    }).select("title company");

    if (!job) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    // 4. Get applicant's professional profile
    const profile = await JobseekerProfile.findOne({
      user: application.applicant,
    }).select(
      "phone profileImage headline about skills location education experience projects socialLinks",
    );

    if (!profile) {
      return res.status(404).json({
        message: "Applicant profile not found",
      });
    }

    // 5. Success response
    return res.status(200).json({
      message: "Applicant profile retrieved successfully",

      application: {
        id: application._id,
        status: application.status,
        appliedAt: application.appliedAt,

        applicant: {
          name: application.name,
          email: application.email,
          phone: application.phone,
        },

        resumeAvailable: Boolean(application.resume),
      },

      job: {
        id: job._id,
        title: job.title,
        company: job.company,
      },

      profile,
    });
  } catch (error) {
    console.error("Get applicant profile error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

// ==========================================
// EXPORTS
// ==========================================

module.exports = {
  applyForJob,
  getMyApplications,
  withdrawApplication,
  getJobApplicants,
  updateApplicationStatus,
  getApplicationById,
  getApplicantProfile,
};
