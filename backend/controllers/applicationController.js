const Application = require("../models/Application");
const Job = require("../models/Job");

const applyToJob = async (req, res) => {

    try {

        const { jobId } = req.params;

        const {
            name,
            email,
            phone,
            coverLetter,
            resume
        } = req.body;

        const job = await Job.findById(jobId);

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        const application = await Application.create({
            job: jobId,
            applicant: req.user.userId,
            name,
            email,
            phone,
            coverLetter,
            resume
        });

        res.status(201).json({
            message: "Application submitted successfully",
            application
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};
const getMyApplications = async (req, res,next)=>{
    try{
        const applications = await Application.find({ applicant: req.user.userId }).populate('job');
        res.status(200).json({
            message: "Applications retrieved successfully",
            applications
        });
    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
}
const getJobApplicants = async (req, res) => {

    try {

        const { jobId } = req.params;

        // Check if job exists
        const job = await Job.findById(jobId);

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        // Job owner
        const jobOwnerId = job.createdBy.toString();

        // Logged-in recruiter
        const loggedInUserId = req.user.userId;

        // Ownership check
        if (jobOwnerId !== loggedInUserId) {
            return res.status(403).json({
                message: "You are not allowed to view applicants for this job"
            });
        }

        // Get applicants
        const applications = await Application.find({
            job: jobId
        }).populate('applicant','name email');

        res.status(200).json({
            message: "Applicants retrieved successfully",
            applications
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};
const getApplicationById = async (req, res) => {

    try {

        const { applicationId } = req.params;

        const application = await Application.findById(applicationId)
            .populate("job", "title company location salary")
            .populate("applicant", "name email");

        if (!application) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        // Check whether this application belongs to a job
        // posted by the logged-in recruiter
        const job = await Job.findById(application.job._id);

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        const jobOwnerId = job.createdBy.toString();
        const loggedInUserId = req.user.userId;

        if (jobOwnerId !== loggedInUserId) {
            return res.status(403).json({
                message: "You are not allowed to view this application"
            });
        }

        res.status(200).json({
            message: "Application retrieved successfully",
            application
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};

module.exports = {
    applyToJob,
    getMyApplications,
    getJobApplicants,
    getApplicationById
};

