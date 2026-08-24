const Application = require("../models/Application");
const Job = require("../models/job");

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

module.exports = {
    applyToJob
};