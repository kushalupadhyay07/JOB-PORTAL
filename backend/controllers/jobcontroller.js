const Job = require("../models/job");
const { ObjectId } = require("mongodb");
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

        return res.status(201).json({
            message: "Job created successfully",
            job
        });

    } catch (error) {

        return res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};
const getAllJobs= async (req, res, next) => {
    try {
        const jobs = await Job.find().populate('createdBy', 'name email'); 
       return  res.status(200).json({
            message: "Jobs retrieved successfully",
            jobs
        });
    } catch (error) {
        return res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};
const  getJobById= async (req,res,next)=>{
    try{
        const job = await Job.findById(req.params.id).populate('createdBy', 'name email');
        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }
        return res.status(200).json({
            message: "Job retrieved successfully",
            job
        });
    } catch (error) {
        return res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
}
const updateJob = async (req, res) => {
    try {

        const { id } = req.params;

        const job = await Job.findById(id);

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        const jobOwnerId = job.createdBy.toString();
        const loggedInUserId = req.user.userId;

        if (jobOwnerId !== loggedInUserId) {
            return res.status(403).json({
                message: "You are not allowed to update this job"
            });
        }

        const {
            title,
            description,
            company,
            location,
            salary,
            skills
        } = req.body;

        job.title = title;
        job.description = description;
        job.company = company;
        job.location = location;
        job.salary = salary;
        job.skills = skills;

        await job.save();

        res.status(200).json({
            message: "Job updated successfully",
            job
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};
const getMyJobs = async (req, res) => {

    try {

        const loggedInUserId = req.user.userId;

        const jobs = await Job.find({
            createdBy: new ObjectId(loggedInUserId)
        });

        res.status(200).json({
            message: "Your jobs retrieved successfully",
            jobs
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};
const deleteJob = async (req, res) => {

    try {

        const { id } = req.params;

        // 1. Job find karo
        const job = await Job.findById(id);

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        // 2. Job kis recruiter ki hai?
        const jobOwnerId = job.createdBy.toString();

        // 3. Currently logged-in recruiter kaun hai?
        const loggedInUserId = req.user.userId;

        // 4. Ownership check
        if (jobOwnerId !== loggedInUserId) {
            return res.status(403).json({
                message: "You are not allowed to delete this job"
            });
        }

        // 5. Job delete karo
        await Job.findByIdAndDelete(id);

        res.status(200).json({
            message: "Job deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};
module.exports = {
    createJob,
    getAllJobs,
    getJobById,
    updateJob,
    getMyJobs,
    deleteJob
};  