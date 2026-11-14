const mongoose = require("mongoose");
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
      applicationDeadline,
    } = req.body;

    // 1. Check recruiter profile
    const recruiterProfile = await RecruiterProfile.findOne({
      user: req.user.userId,
    });

    if (!recruiterProfile) {
      return res.status(404).json({
        message: "Recruiter profile not found",
      });
    }

    // 2. Recruiter must be associated with a company
    if (!recruiterProfile.company) {
      return res.status(403).json({
        message: "You are not associated with any company",
      });
    }

    // 3. Recruiter can post only for his associated company
    if (recruiterProfile.company.toString() !== company) {
      return res.status(403).json({
        message: "You are not authorized to post jobs for this company",
      });
    }

    // 4. Check company exists
    const existingCompany = await Company.findById(company);

    if (!existingCompany) {
      return res.status(404).json({
        message: "Company not found",
      });
    }

    // 5. Company must be verified
    if (existingCompany.verificationStatus !== "verified") {
      return res.status(403).json({
        message: "Company is not verified",
      });
    }

    // 6. Branch validation
    if (branch) {
      const existingBranch = await Branch.findOne({
        _id: branch,
        company: company,
        isActive: true,
        verificationStatus: "verified",
      });

      if (!existingBranch) {
        return res.status(400).json({
          message: "Invalid, inactive or unverified branch",
        });
      }
    }

    // 7. Branch required for non-remote jobs
    if (workMode !== "remote" && !branch) {
      return res.status(400).json({
        message: "Branch is required for onsite or hybrid jobs",
      });
    }

    // 8. Experience validation
    if (
      experience?.minYears !== undefined &&
      experience?.maxYears !== undefined &&
      experience.minYears > experience.maxYears
    ) {
      return res.status(400).json({
        message: "Minimum experience cannot be greater than maximum experience",
      });
    }

    // 9. Salary validation
    if (
      salary?.min !== undefined &&
      salary?.max !== undefined &&
      salary.min > salary.max
    ) {
      return res.status(400).json({
        message: "Minimum salary cannot be greater than maximum salary",
      });
    }

    // 10. Internship-specific validation
    if (jobType === "internship") {
      if (!internshipDuration) {
        return res.status(400).json({
          message: "Internship duration is required",
        });
      }

      if (isPaid === true && stipend === undefined) {
        return res.status(400).json({
          message: "Stipend is required for a paid internship",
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
      applicationDeadline,
    });

    res.status(201).json({
      message: "Job created successfully",
      job,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};
// GET MY JOBS
const getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({
      recruiter: req.user.userId,
      status: {
        $ne: "deleted",
      },
    })
      .populate("company", "name logo verificationStatus")
      .populate("branch", "name city state")
      .sort({
        createdAt: -1,
      });

    res.status(200).json({
      message: "Jobs retrieved successfully",
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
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
      applicationDeadline,
    } = req.body;

    // Find only the logged-in recruiter's job
    const job = await Job.findOne({
      _id: id,
      recruiter: req.user.userId,
      status: {
        $ne: "deleted",
      },
    });

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    // If branch is provided, validate it
    if (branch) {
      const existingBranch = await Branch.findOne({
        _id: branch,
        company: job.company,
        isActive: true,
        verificationStatus: "verified",
      });

      if (!existingBranch) {
        return res.status(400).json({
          message: "Invalid or inactive branch",
        });
      }

      job.branch = branch;
    }

    // Branch is required for onsite/hybrid
    if (workMode && workMode !== "remote" && !branch && !job.branch) {
      return res.status(400).json({
        message: "Branch is required for onsite or hybrid jobs",
      });
    }

    // Experience validation
    if (
      experience?.minYears !== undefined &&
      experience?.maxYears !== undefined &&
      experience.minYears > experience.maxYears
    ) {
      return res.status(400).json({
        message: "Minimum experience cannot be greater than maximum experience",
      });
    }

    // Salary validation
    if (
      salary?.min !== undefined &&
      salary?.max !== undefined &&
      salary.min > salary.max
    ) {
      return res.status(400).json({
        message: "Minimum salary cannot be greater than maximum salary",
      });
    }

    // Internship validation
    if (jobType === "internship") {
      if (!internshipDuration) {
        return res.status(400).json({
          message: "Internship duration is required",
        });
      }

      if (isPaid === true && stipend === undefined) {
        return res.status(400).json({
          message: "Stipend is required for a paid internship",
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
    job.internshipDuration = internshipDuration ?? job.internshipDuration;
    job.isPaid = isPaid ?? job.isPaid;
    job.location = location ?? job.location;
    job.applicationDeadline = applicationDeadline ?? job.applicationDeadline;

    await job.save();

    res.status(200).json({
      message: "Job updated successfully",
      job,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};
// CLOSE MY JOB
const closeJob = async (req, res) => {
  try {
    const { id } = req.params;

    const job = await Job.findOne({
      _id: id,
      recruiter: req.user.userId,
    });

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    if (job.status === "deleted") {
      return res.status(400).json({
        message: "Deleted job cannot be closed",
      });
    }

    if (job.status === "closed") {
      return res.status(400).json({
        message: "Job is already closed",
      });
    }

    if (job.status === "expired") {
      return res.status(400).json({
        message: "Expired job cannot be closed",
      });
    }

    job.status = "closed";

    await job.save();

    res.status(200).json({
      message: "Job closed successfully",
      job,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// DEACTIVATE MY JOB
const deactivateJob = async (req, res) => {
  try {
    const { id } = req.params;

    const job = await Job.findOne({
      _id: id,
      recruiter: req.user.userId,
    });

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    if (job.status === "deleted") {
      return res.status(400).json({
        message: "Job is already deleted",
      });
    }

    job.status = "deleted";

    await job.save();

    res.status(200).json({
      message: "Job deactivated successfully",
      job,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET SINGLE JOB
const getJobById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid job ID",
      });
    }

    const job = await Job.findOne({
      _id: id,
      status: {
        $ne: "deleted",
      },
      moderationStatus: { $ne: "suspended" },
    })
      .populate(
        "company",
        "name logo website industry companySize verificationStatus",
      )
      .populate("branch", "name address city state country");

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    res.status(200).json({
      message: "Job retrieved successfully",
      job,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET ALL / SEARCH / FILTER ACTIVE JOBS

const getAllJobs = async (req, res) => {
  try {
    const {
      search,
      company,
      skills,
      jobType,
      workMode,
      minExperience,
      maxExperience,
      minSalary,
      maxSalary,
      internshipPaid,
      city,
      state,
      country,
      page: pageQuery,
      limit: limitQuery,
    } = req.query;

    // 1. Pagination values
    const page = Number(pageQuery ?? 1);
    const requestedLimit = Number(limitQuery ?? 10);

    // Validate page and limit
    if (!Number.isSafeInteger(page) || page < 1) {
      return res.status(400).json({
        message: "Page must be a positive integer",
      });
    }

    if (!Number.isSafeInteger(requestedLimit) || requestedLimit < 1) {
      return res.status(400).json({
        message: "Limit must be a positive integer",
      });
    }

    // Maximum 50 jobs per request
    const limit = Math.min(requestedLimit, 50);

    const skip = (page - 1) * limit;

    // 2. Base filter
    let filter = {
      status: "active",
      moderationStatus: { $ne: "suspended" },
    };

    // 3. Search by title, description or skills
    if (search) {
      filter.$or = [
        {
          title: {
            $regex: search,
            $options: "i",
          },
        },
        {
          description: {
            $regex: search,
            $options: "i",
          },
        },
        {
          skills: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    // 4. Filter by company
    if (company) {
      filter.company = company;
    }

    // 5. Filter by skills
    if (skills) {
      filter.skills = {
        $regex: skills,
        $options: "i",
      };
    }

    // 6. Filter by job type
    if (jobType) {
      filter.jobType = jobType;
    }

    // 7. Filter by work mode
    if (workMode) {
      filter.workMode = workMode;
    }

    // 8. Filter by location
    if (city) {
      filter["location.city"] = {
        $regex: city,
        $options: "i",
      };
    }

    if (state) {
      filter["location.state"] = {
        $regex: state,
        $options: "i",
      };
    }

    if (country) {
      filter["location.country"] = {
        $regex: country,
        $options: "i",
      };
    }

    // 9. Filter by experience
    if (minExperience !== undefined) {
      filter["experience.minYears"] = {
        $gte: Number(minExperience),
      };
    }

    if (maxExperience !== undefined) {
      filter["experience.maxYears"] = {
        $lte: Number(maxExperience),
      };
    }

    // 10. Filter by salary
    if (minSalary !== undefined) {
      filter["salary.min"] = {
        $gte: Number(minSalary),
      };
    }

    if (maxSalary !== undefined) {
      filter["salary.max"] = {
        $lte: Number(maxSalary),
      };
    }

    // 11. Internship paid / unpaid filter
    if (jobType === "internship" && internshipPaid !== undefined) {
      filter.isPaid = internshipPaid === "true";
    }

    // 12. Get total count and paginated jobs
    const [totalCount, jobs] = await Promise.all([
      Job.countDocuments(filter),

      Job.find(filter)
        .populate(
          "company",
          "name logo website industry companySize verificationStatus",
        )
        .populate("branch", "name city state country")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
    ]);

    // 13. Pagination information
    const totalPages = Math.ceil(totalCount / limit);

    // 14. Response
    res.status(200).json({
      message: "Jobs retrieved successfully",
      count: jobs.length,
      totalCount,
      currentPage: page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1 && totalPages > 0,
      jobs,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET ALL ACTIVE JOBS OF A COMPANY
const getCompanyJobs = async (req, res) => {
  try {
    const { companyId } = req.params;

    // Check company exists and is verified
    const company = await Company.findOne({
      _id: companyId,
      verificationStatus: "verified",
    });

    if (!company) {
      return res.status(404).json({
        message: "Company not found",
      });
    }

    const jobs = await Job.find({
      company: companyId,
      status: "active",
      moderationStatus: { $ne: "suspended" },
    })
      .populate(
        "company",
        "name logo website industry companySize verificationStatus",
      )
      .populate("branch", "name city state country")
      .sort({
        createdAt: -1,
      });

    res.status(200).json({
      message: "Company jobs retrieved successfully",
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET NEARBY ACTIVE JOBS
const getNearbyJobs = async (req, res) => {
  try {
    const { latitude, longitude, radius = 10 } = req.query;

    // Validate latitude and longitude
    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        message: "Latitude and longitude are required",
      });
    }

    const lat = Number(latitude);
    const lng = Number(longitude);
    const radiusKm = Number(radius);

    if (Number.isNaN(lat) || Number.isNaN(lng) || Number.isNaN(radiusKm)) {
      return res.status(400).json({
        message: "Latitude, longitude and radius must be valid numbers",
      });
    }

    // Valid latitude range
    if (lat < -90 || lat > 90) {
      return res.status(400).json({
        message: "Invalid latitude",
      });
    }

    // Valid longitude range
    if (lng < -180 || lng > 180) {
      return res.status(400).json({
        message: "Invalid longitude",
      });
    }

    if (radiusKm <= 0) {
      return res.status(400).json({
        message: "Radius must be greater than 0",
      });
    }

    const jobs = await Job.find({
      status: "active",
      moderationStatus: { $ne: "suspended" },
      "location.geo": {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [lng, lat],
          },

          $maxDistance: radiusKm * 1000,
        },
      },
    })
      .populate(
        "company",
        "name logo website industry companySize verificationStatus",
      )
      .populate("branch", "name city state country");

    res.status(200).json({
      message: "Nearby jobs retrieved successfully",
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  createJob,
  getMyJobs,
  updateJob,
  closeJob,
  deactivateJob,
  getJobById,
  getAllJobs,
  getCompanyJobs,
  getNearbyJobs,
};
