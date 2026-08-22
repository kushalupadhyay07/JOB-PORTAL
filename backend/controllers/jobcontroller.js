const Job = require("../models/job");

const createJob = async (req, res, next) => {

    try {

        const {
            title,
            description,
            company,
            location,
            salary,
            skills
        } = req.body;

        const job = await Job.create({
            title,
            description,
            company,
            location,
            salary,
            skills,
            createdBy: req.user.userId
        });

        res.status(201).json({
            message: "Job created successfully",
            job
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};

module.exports = {
    createJob
};  