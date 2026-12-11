const mongoose = require("mongoose");

const Interview = require("../models/Interview");
const Application = require("../models/Application");
const Job = require("../models/Job");
const User = require("../models/User");

const { createNotification } = require("../services/notificationService");

// ==========================================
// SAFE INTERVIEW NOTIFICATION HELPER
// ==========================================

const sendInterviewNotificationSafely = async (
  recipientId,
  buildNotification,
) => {
  try {
    // Find notification recipient
    const recipient = await User.findById(recipientId).select("name email");

    if (!recipient) {
      return;
    }

    // Create notification
    await createNotification(buildNotification(recipient));
  } catch (error) {
    // Notification failure should not affect interview operation
    console.error("Interview notification error:", error.message);
  }
};

// SCHEDULE INTERVIEW
const scheduleInterview = async (req, res) => {
  try {
    const { applicationId } = req.params;

    const {
      roundName,
      interviewType,
      scheduledAt,
      duration,
      meetingLink,
      location,
      notes,
    } = req.body;

    // 1. Validate application ID
    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        message: "Invalid application ID",
      });
    }

    // 2. Required fields
    if (!roundName || !interviewType || !scheduledAt || !duration) {
      return res.status(400).json({
        message:
          "Round name, interview type, scheduled time and duration are required",
      });
    }

    // 3. Validate interview type
    const allowedTypes = ["online", "in-person", "phone"];

    if (!allowedTypes.includes(interviewType)) {
      return res.status(400).json({
        message: "Invalid interview type",
      });
    }

    // 4. Find application
    const application = await Application.findById(applicationId);

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    // 5. Check job ownership
    const job = await Job.findOne({
      _id: application.job,
      recruiter: req.user.userId,
    });

    if (!job) {
      return res.status(403).json({
        message:
          "You are not authorized to schedule an interview for this application",
      });
    }

    // 6. Check application status
    if (application.status !== "shortlisted") {
      return res.status(400).json({
        message: "Interview can only be scheduled for a shortlisted applicant",
      });
    }

    // 7. Scheduled time must be in future
    const interviewTime = new Date(scheduledAt);

    if (Number.isNaN(interviewTime.getTime())) {
      return res.status(400).json({
        message: "Invalid scheduled time",
      });
    }

    if (interviewTime <= new Date()) {
      return res.status(400).json({
        message: "Interview time must be in the future",
      });
    }

    // 8. Duration validation
    const durationValue = Number(duration);

    if (!Number.isFinite(durationValue) || durationValue < 1) {
      return res.status(400).json({
        message: "Duration must be a valid number of at least 1 minute",
      });
    }

    // 9. Online interview requires meeting link
    if (interviewType === "online" && !meetingLink) {
      return res.status(400).json({
        message: "Meeting link is required for online interviews",
      });
    }

    // 10. In-person interview requires location
    if (interviewType === "in-person" && !location) {
      return res.status(400).json({
        message: "Location is required for in-person interviews",
      });
    }

    // 11. Phone interview should not use online-only fields
    if (interviewType === "phone" && meetingLink) {
      return res.status(400).json({
        message: "Meeting link is not required for phone interviews",
      });
    }

    // 12. Create interview
    const interview = await Interview.create({
      application: applicationId,

      scheduledBy: req.user.userId,

      roundName,

      interviewType,

      scheduledAt: interviewTime,

      duration: durationValue,

      meetingLink,
      location,
      notes,

      status: "scheduled",
    });

    //notify applicant safely
    await sendInterviewNotificationSafely(
      application.applicant,
      (applicant) => ({
        recipient: applicant._id,
        email: applicant.email,
        type: "interview_scheduled",
        title: "Interview scheduled",
        message: `Your ${roundName} interview for "${job.title}" has been scheduled on ${new Date(scheduledAt).toLocaleString()}.`,
        relatedJob: job._id,
        relatedApplication: application._id,
        relatedInterview: interview._id,
      }),
    );

    res.status(201).json({
      message: "Interview scheduled successfully",
      interview,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// RESCHEDULE INTERVIEW
const rescheduleInterview = async (req, res) => {
  try {
    const { interviewId } = req.params;

    const { scheduledAt } = req.body;

    // 1. Validate interview ID
    if (!mongoose.Types.ObjectId.isValid(interviewId)) {
      return res.status(400).json({
        message: "Invalid interview ID",
      });
    }

    // 2. Scheduled time required
    if (!scheduledAt) {
      return res.status(400).json({
        message: "New scheduled time is required",
      });
    }

    // 3. Find interview
    const interview = await Interview.findById(interviewId);

    if (!interview) {
      return res.status(404).json({
        message: "Interview not found",
      });
    }

    // 4. Find application
    const application = await Application.findById(interview.application);

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    // 5. Check job ownership
    const job = await Job.findOne({
      _id: application.job,
      recruiter: req.user.userId,
    });

    if (!job) {
      return res.status(403).json({
        message: "You are not authorized to reschedule this interview",
      });
    }

    // 6. Check current interview status
    if (
      interview.status === "cancelled" ||
      interview.status === "completed" ||
      interview.status === "no_show"
    ) {
      return res.status(400).json({
        message: "This interview cannot be rescheduled",
      });
    }

    // 7. Validate new date/time
    const newInterviewTime = new Date(scheduledAt);

    if (Number.isNaN(newInterviewTime.getTime())) {
      return res.status(400).json({
        message: "Invalid scheduled time",
      });
    }

    if (newInterviewTime <= new Date()) {
      return res.status(400).json({
        message: "New interview time must be in the future",
      });
    }

    // 8. Update interview time
    interview.scheduledAt = newInterviewTime;

    // New time needs confirmation again
    interview.status = "scheduled";

    await interview.save();

    // Notify applicant safely
    await sendInterviewNotificationSafely(
      application.applicant,
      (applicant) => ({
        recipient: applicant._id,
        email: applicant.email,
        type: "interview_rescheduled",
        title: "Interview rescheduled",
        message: `Your ${interview.roundName} interview for "${job.title}" has been rescheduled to ${newInterviewTime.toLocaleString()}. Please confirm the new interview time.`,
        relatedJob: job._id,
        relatedApplication: application._id,
        relatedInterview: interview._id,
      }),
    );

    return res.status(200).json({
      message: "Interview rescheduled successfully",
      interview,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// CANCEL INTERVIEW
const cancelInterview = async (req, res) => {
  try {
    const { interviewId } = req.params;
    const { cancellationReason } = req.body;

    // 1. Validate interview ID
    if (!mongoose.Types.ObjectId.isValid(interviewId)) {
      return res.status(400).json({
        message: "Invalid interview ID",
      });
    }

    // 2. Cancellation reason required
    if (!cancellationReason) {
      return res.status(400).json({
        message: "Cancellation reason is required",
      });
    }

    // 3. Find interview
    const interview = await Interview.findById(interviewId);

    if (!interview) {
      return res.status(404).json({
        message: "Interview not found",
      });
    }

    // 4. Find application
    const application = await Application.findById(interview.application);

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    // 5. Check job ownership
    const job = await Job.findOne({
      _id: application.job,
      recruiter: req.user.userId,
    });

    if (!job) {
      return res.status(403).json({
        message: "You are not authorized to cancel this interview",
      });
    }

    // 6. Check current status
    if (interview.status === "cancelled") {
      return res.status(400).json({
        message: "Interview is already cancelled",
      });
    }

    if (interview.status === "completed") {
      return res.status(400).json({
        message: "Completed interview cannot be cancelled",
      });
    }

    if (interview.status === "no_show") {
      return res.status(400).json({
        message: "No-show interview cannot be cancelled",
      });
    }

    // 7. Cancel interview
    interview.status = "cancelled";
    interview.cancellationReason = cancellationReason;

    await interview.save();

    // Notify applicant safely
    await sendInterviewNotificationSafely(
      application.applicant,
      (applicant) => ({
        recipient: applicant._id,
        email: applicant.email,
        type: "interview_cancelled",
        title: "Interview cancelled",
        message: `Your ${interview.roundName} interview for "${job.title}" has been cancelled. Reason: ${cancellationReason}`,
        relatedJob: job._id,
        relatedApplication: application._id,
        relatedInterview: interview._id,
      }),
    );

    res.status(200).json({
      message: "Interview cancelled successfully",
      interview,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// COMPLETE INTERVIEW
const completeInterview = async (req, res) => {
  try {
    const { interviewId } = req.params;

    // 1. Validate interview ID
    if (!mongoose.Types.ObjectId.isValid(interviewId)) {
      return res.status(400).json({
        message: "Invalid interview ID",
      });
    }

    // 2. Find interview
    const interview = await Interview.findById(interviewId);

    if (!interview) {
      return res.status(404).json({
        message: "Interview not found",
      });
    }

    // 3. Find application
    const application = await Application.findById(interview.application);

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    // 4. Check job ownership
    const job = await Job.findOne({
      _id: application.job,
      recruiter: req.user.userId,
    });

    if (!job) {
      return res.status(403).json({
        message: "You are not authorized to complete this interview",
      });
    }

    // 5. Interview must be confirmed
    if (interview.status !== "confirmed") {
      return res.status(400).json({
        message: "Only confirmed interviews can be marked as completed",
      });
    }

    // 6. Complete interview
    interview.status = "completed";
    interview.completedAt = new Date();

    await interview.save();

    // Notify applicant safely
    await sendInterviewNotificationSafely(
      application.applicant,
      (applicant) => ({
        recipient: applicant._id,
        email: applicant.email,
        type: "interview_completed",
        title: "Interview completed",
        message: `Your ${interview.roundName} interview for "${job.title}" has been completed.`,
        relatedJob: job._id,
        relatedApplication: application._id,
        relatedInterview: interview._id,
      }),
    );

    return res.status(200).json({
      message: "Interview marked as completed successfully",
      interview,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET MY INTERVIEWS - JOBSEEKER
const getMyInterviews = async (req, res) => {
  try {
    // 1. Find all applications of logged-in jobseeker
    const applications = await Application.find({
      applicant: req.user.userId,
    }).select("_id");

    const applicationIds = applications.map((application) => application._id);

    // 2. Find interviews related to those applications
    const interviews = await Interview.find({
      application: {
        $in: applicationIds,
      },
    })
      .populate({
        path: "application",
        select: "job status",
        populate: {
          path: "job",
          select: "title jobType workMode company branch",
          populate: [
            {
              path: "company",
              select: "name logo website",
            },
            {
              path: "branch",
              select: "name city state country",
            },
          ],
        },
      })
      .populate("scheduledBy", "name email")
      .sort({
        scheduledAt: 1,
      });

    res.status(200).json({
      message: "Interviews retrieved successfully",
      count: interviews.length,
      interviews,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};
// ==========================================
// CONFIRM INTERVIEW - JOBSEEKER
// ==========================================

const confirmInterview = async (req, res) => {
  try {
    const { interviewId } = req.params;

    // 1. Validate interview ID
    if (!mongoose.isValidObjectId(interviewId)) {
      return res.status(400).json({
        message: "Invalid interview ID",
      });
    }

    // 2. Find interview
    const interview = await Interview.findById(interviewId);

    if (!interview) {
      return res.status(404).json({
        message: "Interview not found",
      });
    }

    // 3. Find related application
    const application = await Application.findById(interview.application);

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    // 4. Only applicant can confirm
    if (String(application.applicant) !== String(req.user.userId)) {
      return res.status(403).json({
        message: "You are not authorized to confirm this interview",
      });
    }

    // 5. Interview must be scheduled
    if (interview.status !== "scheduled") {
      return res.status(400).json({
        message: "Only scheduled interviews can be confirmed",
      });
    }

    // 6. Verify related job before updating interview
    const job = await Job.findById(application.job);

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    // 7. Confirm interview
    interview.status = "confirmed";
    await interview.save();

    // 8. Notify recruiter safely
    await sendInterviewNotificationSafely(
      interview.scheduledBy,
      (recruiter) => ({
        recipient: recruiter._id,
        email: recruiter.email,
        type: "interview_confirmed",
        title: "Interview confirmed",
        message: `${application.name || "Candidate"} has confirmed the ${interview.roundName} interview for "${job.title}".`,
        relatedJob: job._id,
        relatedApplication: application._id,
        relatedInterview: interview._id,
      }),
    );

    return res.status(200).json({
      message: "Interview confirmed successfully",
      interview,
    });
  } catch (error) {
    console.error("Confirm interview error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

// GET MY INTERVIEWS - RECRUITER
const getRecruiterInterviews = async (req, res) => {
  try {
    const interviews = await Interview.find({
      scheduledBy: req.user.userId,
    })
      .populate({
        path: "application",
        select: "applicant job status",
        populate: [
          {
            path: "applicant",
            select: "name email",
          },
          {
            path: "job",
            select: "title jobType workMode company branch",
            populate: [
              {
                path: "company",
                select: "name logo website",
              },
              {
                path: "branch",
                select: "name city state country",
              },
            ],
          },
        ],
      })
      .sort({
        scheduledAt: 1,
      });

    res.status(200).json({
      message: "Recruiter interviews retrieved successfully",
      count: interviews.length,
      interviews,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET SINGLE INTERVIEW
const getInterviewById = async (req, res) => {
  try {
    const { interviewId } = req.params;

    // 1. Validate interview ID
    if (!mongoose.Types.ObjectId.isValid(interviewId)) {
      return res.status(400).json({
        message: "Invalid interview ID",
      });
    }

    // 2. Find interview
    const interview = await Interview.findById(interviewId);

    if (!interview) {
      return res.status(404).json({
        message: "Interview not found",
      });
    }

    // 3. Find related application
    const application = await Application.findById(interview.application);

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    // 4. Find related job
    const job = await Job.findById(application.job);

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    // 5. Check access
    const isRecruiter = job.recruiter.toString() === req.user.userId;

    const isApplicant = application.applicant.toString() === req.user.userId;

    if (!isRecruiter && !isApplicant) {
      return res.status(403).json({
        message: "You are not authorized to view this interview",
      });
    }

    // 6. Populate required details
    const detailedInterview = await Interview.findById(interviewId)
      .populate("scheduledBy", "name email")
      .populate({
        path: "application",
        select: "name email phone resume coverLetter status applicant job",
        populate: [
          {
            path: "applicant",
            select: "name email",
          },
          {
            path: "job",
            select: "title description jobType workMode company branch",
            populate: [
              {
                path: "company",
                select: "name logo website industry",
              },
              {
                path: "branch",
                select: "name address city state country",
              },
            ],
          },
        ],
      });

    res.status(200).json({
      message: "Interview details retrieved successfully",
      interview: detailedInterview,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  scheduleInterview,
  rescheduleInterview,
  cancelInterview,
  completeInterview,
  getMyInterviews,
  confirmInterview,
  getRecruiterInterviews,
  getInterviewById,
};
