const express = require("express");

const {
    scheduleInterview,rescheduleInterview, cancelInterview, completeInterview,getMyInterviews,confirmInterview,getRecruiterInterviews
    ,getInterviewById
} = require("../controllers/interviewController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const interviewRouter = express.Router();


// GET MY INTERVIEWS - JOBSEEKER ONLY
interviewRouter.get(
    "/interviews/my-interviews",
    authMiddleware,
    roleMiddleware("jobseeker"),
    getMyInterviews
);

// GET MY INTERVIEWS - RECRUITER ONLY
interviewRouter.get(
    "/interviews/recruiter",
    authMiddleware,
    roleMiddleware("recruiter"),
    getRecruiterInterviews
);

// GET SINGLE INTERVIEW
interviewRouter.get(
    "/interviews/:interviewId",
    authMiddleware,
    getInterviewById
);

// SCHEDULE INTERVIEW - RECRUITER ONLY
interviewRouter.post(
    "/applications/:applicationId/interviews",
    authMiddleware,
    roleMiddleware("recruiter"),
    scheduleInterview
);

// RESCHEDULE INTERVIEW - RECRUITER ONLY
interviewRouter.put(
    "/interviews/:interviewId/reschedule",
    authMiddleware,
    roleMiddleware("recruiter"),
    rescheduleInterview
);

// CANCEL INTERVIEW - RECRUITER ONLY
interviewRouter.put(
    "/interviews/:interviewId/cancel",
    authMiddleware,
    roleMiddleware("recruiter"),
    cancelInterview
);

// COMPLETE INTERVIEW - RECRUITER ONLY
interviewRouter.put(
    "/interviews/:interviewId/complete",
    authMiddleware,
    roleMiddleware("recruiter"),
    completeInterview
);


// CONFIRM INTERVIEW - JOBSEEKER ONLY
interviewRouter.patch(
    "/interviews/:interviewId/confirm",
    authMiddleware,
    roleMiddleware("jobseeker"),
    confirmInterview
);

module.exports = interviewRouter;