const Job = require("../models/Job");
const Company = require("../models/Company");
const Branch = require("../models/Branch");
const RecruiterProfile = require("../models/RecruiterProfile");


// CREATE JOB
const createJob = async (req, res) => {
    try {
        const {
            company,
            branch,
            title,
            description,
            skills,
            jobType,
            workMode,
            experience,
            salary,
            stipend,
            internshipDuration,
            isPaid,
            location,
            applicationDeadline
        } = req.body;


        // 1. Check recruiter profile
        const recruiterProfile = await RecruiterProfile.findOne({
            user: req.user.userId
        });

        if (!recruiterProfile) {
            return res.status(404).json({
                message: "Recruiter profile not found"
            });
        }


        // 2. Recruiter must be associated with a company
        if (!recruiterProfile.company) {
            return res.status(403).json({
                message: "You are not associated with any company"
            });
        }


        // 3. Recruiter can post only for his associated company
        if (recruiterProfile.company.toString() !== company) {
            return res.status(403).json({
                message: "You are not authorized to post jobs for this company"
            });
        }


        // 4. Check company exists
        const existingCompany = await Company.findById(company);

        if (!existingCompany) {
            return res.status(404).json({
                message: "Company not found"
            });
        }


        // 5. Company must be verified
        if (existingCompany.verificationStatus !== "verified") {
            return res.status(403).json({
                message: "Company is not verified"
            });
        }


        // 6. Branch validation
        if (branch) {
            const existingBranch = await Branch.findOne({
                _id: branch,
                company: company,
                isActive: true
            });

            if (!existingBranch) {
                return res.status(400).json({
                    message: "Invalid or inactive branch"
                });
            }
        }


        // 7. Branch required for non-remote jobs
        if (workMode !== "remote" && !branch) {
            return res.status(400).json({
                message: "Branch is required for onsite or hybrid jobs"
            });
        }


        // 8. Experience validation
        if (
            experience?.minYears !== undefined &&
            experience?.maxYears !== undefined &&
            experience.minYears > experience.maxYears
        ) {
            return res.status(400).json({
                message: "Minimum experience cannot be greater than maximum experience"
            });
        }


        // 9. Salary validation
        if (
            salary?.min !== undefined &&
            salary?.max !== undefined &&
            salary.min > salary.max
        ) {
            return res.status(400).json({
                message: "Minimum salary cannot be greater than maximum salary"
            });
        }


        // 10. Internship-specific validation
        if (jobType === "internship") {

            if (!internshipDuration) {
                return res.status(400).json({
                    message: "Internship duration is required"
                });
            }

            if (isPaid === true && stipend === undefined) {
                return res.status(400).json({
                    message: "Stipend is required for a paid internship"
                });
            }
        }


        // 11. Create job
        const job = await Job.create({
            recruiter: req.user.userId,
            company,
            branch,
            title,
            description,
            skills,
            jobType,
            workMode,
            experience,
            salary,
            stipend,
            internshipDuration,
            isPaid,
            location,
            applicationDeadline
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
// GET MY JOBS
const getMyJobs = async (req, res) => {
    try {

        const jobs = await Job.find({
            recruiter: req.user.userId,
            status: {
                $ne: "deleted"
            }
        })
        .populate(
            "company",
            "name logo verificationStatus"
        )
        .populate(
            "branch",
            "name city state"
        )
        .sort({
            createdAt: -1
        });

        res.status(200).json({
            message: "Jobs retrieved successfully",
            count: jobs.length,
            jobs
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};

// UPDATE MY JOB
const updateJob = async (req, res) => {

    try {

        const { id } = req.params;

        const {
            branch,
            title,
            description,
            skills,
            jobType,
            workMode,
            experience,
            salary,
            stipend,
            internshipDuration,
            isPaid,
            location,
            applicationDeadline
        } = req.body;


        // Find only the logged-in recruiter's job
        const job = await Job.findOne({
            _id: id,
            recruiter: req.user.userId,
            status: {
                $ne: "deleted"
            }
        });

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }


        // If branch is provided, validate it
        if (branch) {

            const existingBranch = await Branch.findOne({
                _id: branch,
                company: job.company,
                isActive: true
            });

            if (!existingBranch) {
                return res.status(400).json({
                    message: "Invalid or inactive branch"
                });
            }

            job.branch = branch;
        }


        // Branch is required for onsite/hybrid
        if (workMode && workMode !== "remote" && !branch && !job.branch) {
            return res.status(400).json({
                message: "Branch is required for onsite or hybrid jobs"
            });
        }


        // Experience validation
        if (
            experience?.minYears !== undefined &&
            experience?.maxYears !== undefined &&
            experience.minYears > experience.maxYears
        ) {
            return res.status(400).json({
                message: "Minimum experience cannot be greater than maximum experience"
            });
        }


        // Salary validation
        if (
            salary?.min !== undefined &&
            salary?.max !== undefined &&
            salary.min > salary.max
        ) {
            return res.status(400).json({
                message: "Minimum salary cannot be greater than maximum salary"
            });
        }


        // Internship validation
        if (jobType === "internship") {

            if (!internshipDuration) {
                return res.status(400).json({
                    message: "Internship duration is required"
                });
            }

            if (isPaid === true && stipend === undefined) {
                return res.status(400).json({
                    message: "Stipend is required for a paid internship"
                });
            }
        }


        // Update allowed fields only
        job.title = title ?? job.title;
        job.description = description ?? job.description;
        job.skills = skills ?? job.skills;
        job.jobType = jobType ?? job.jobType;
        job.workMode = workMode ?? job.workMode;
        job.experience = experience ?? job.experience;
        job.salary = salary ?? job.salary;
        job.stipend = stipend ?? job.stipend;
        job.internshipDuration =
            internshipDuration ?? job.internshipDuration;
        job.isPaid = isPaid ?? job.isPaid;
        job.location = location ?? job.location;
        job.applicationDeadline =
            applicationDeadline ?? job.applicationDeadline;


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


module.exports = {
    createJob,
    getMyJobs,
    updateJob
};