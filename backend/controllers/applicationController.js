const mongoose = require("mongoose");

const Application = require("../models/Application");
const Job = require("../models/Job");
const User = require("../models/User");


// APPLY FOR JOB
const applyForJob = async (req, res) => {

    try {

        const { jobId } = req.params;

        const {
            phone,
            resume,
            coverLetter
        } = req.body;


        // 1. Validate Job ID
        if (!mongoose.Types.ObjectId.isValid(jobId)) {
            return res.status(400).json({
                message: "Invalid job ID"
            });
        }


        // 2. Resume is required
        if (!resume) {
            return res.status(400).json({
                message: "Resume is required"
            });
        }


        // 3. Find active job
        const job = await Job.findOne({
            _id: jobId,
            status: "active"
        });

        if (!job) {
            return res.status(404).json({
                message: "Job is not available for application"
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
                message: "Application deadline has passed"
            });
        }


        // 5. Get logged-in user
        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }


        // 6. Check if already applied
        const existingApplication = await Application.findOne({
            applicant: req.user.userId,
            job: jobId
        });

        if (existingApplication) {
            return res.status(400).json({
                message: "You have already applied for this job"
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

            status: "applied"
        });


        res.status(201).json({
            message: "Job application submitted successfully",
            application
        });

    } catch (error) {

        // Duplicate index protection
        if (error.code === 11000) {
            return res.status(400).json({
                message: "You have already applied for this job"
            });
        }


        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};

// GET MY APPLICATIONS
const getMyApplications = async (req, res) => {

    try {

        const applications = await Application.find({
            applicant: req.user.userId
        })
        .populate(
            "job",
            "title jobType workMode status applicationDeadline"
        )
        .populate(
            "job.company",
            "name logo website verificationStatus"
        )
        .populate(
            "job.branch",
            "name city state country"
        )
        .sort({
            appliedAt: -1
        });


        res.status(200).json({
            message: "Applications retrieved successfully",
            count: applications.length,
            applications
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};

module.exports = {
    applyForJob,
    getMyApplications
};
