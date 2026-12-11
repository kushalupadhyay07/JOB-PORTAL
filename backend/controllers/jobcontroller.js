const mongoose = require("mongoose");
const Job = require("../models/Job");
const Company = require("../models/Company");
const Branch = require("../models/Branch");
const RecruiterProfile = require("../models/RecruiterProfile");

// ==========================================
// CREATE JOB - RECRUITER ONLY
// ==========================================

const createJob = async (req, res) => {
  try {
    const {
      company,
      branch,
      title,
      description,
      skills,
      jobType,
      workMode = "onsite",
      experience,
      salary,
      stipend,
      internshipDuration,
      isPaid,
      applicationDeadline,
    } = req.body || {};

    // 1. Validate basic information
    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      return res.status(400).json({
        message: "Job title and description are required",
      });
    }

    // 2. Validate job type
    const allowedJobTypes = [
      "full-time",
      "part-time",
      "internship",
      "contract",
    ];

    if (!allowedJobTypes.includes(jobType)) {
      return res.status(400).json({
        message: "Invalid job type",
      });
    }

    // 3. Validate work mode
    const allowedWorkModes = ["onsite", "hybrid", "remote"];

    if (!allowedWorkModes.includes(workMode)) {
      return res.status(400).json({
        message: "Invalid work mode",
      });
    }

    // 4. Validate company ID
    if (!mongoose.isValidObjectId(company)) {
      return res.status(400).json({
        message: "Invalid company ID",
      });
    }

    // 5. Find recruiter profile
    const recruiterProfile = await RecruiterProfile.findOne({
      user: req.user.userId,
    });

    if (!recruiterProfile) {
      return res.status(404).json({
        message: "Recruiter profile not found",
      });
    }

    // 6. Check recruiter-company association
    if (
      !recruiterProfile.company ||
      String(recruiterProfile.company) !== String(company)
    ) {
      return res.status(403).json({
        message: "You are not authorized to post jobs for this company",
      });
    }

    // 7. Verify company
    const existingCompany = await Company.findOne({
      _id: company,
      verificationStatus: "verified",
    });

    if (!existingCompany) {
      return res.status(403).json({
        message: "Company does not exist or is not verified",
      });
    }

    // 8. Validate branch and prepare location
    let selectedBranch = null;
    let jobLocation = {};

    if (workMode === "remote") {
      // Remote jobs do not use a physical branch.
      if (branch) {
        return res.status(400).json({
          message: "Branch must not be selected for remote jobs",
        });
      }
    } else {
      // Onsite and hybrid jobs require a verified branch.
      if (!branch || !mongoose.isValidObjectId(branch)) {
        return res.status(400).json({
          message: "Please select a valid company branch",
        });
      }

      selectedBranch = await Branch.findOne({
        _id: branch,
        company,
        isActive: true,
        verificationStatus: "verified",
      });

      if (!selectedBranch) {
        return res.status(400).json({
          message: "Selected branch is invalid, inactive or unverified",
        });
      }

      // Location comes from the verified branch, not the client.
      jobLocation = {
        address: selectedBranch.address,
        city: selectedBranch.city,
        state: selectedBranch.state,
        country: selectedBranch.country,
        geo: selectedBranch.geo,
      };
    }

    // Helper: validate numeric values without accepting empty strings.
    const parseOptionalNumber = (value) => {
      if (value === undefined || value === null || value === "") {
        return undefined;
      }

      if (typeof value !== "number" && typeof value !== "string") {
        return NaN;
      }

      if (typeof value === "string" && !value.trim()) {
        return undefined;
      }

      const parsed = Number(value);

      return Number.isFinite(parsed) ? parsed : NaN;
    };

    // 9. Validate experience
    if (
      experience !== undefined &&
      (!experience ||
        typeof experience !== "object" ||
        Array.isArray(experience))
    ) {
      return res.status(400).json({
        message: "Invalid experience details",
      });
    }

    const minYears = parseOptionalNumber(experience?.minYears) ?? 0;

    const maxYears = parseOptionalNumber(experience?.maxYears);

    if (
      !Number.isFinite(minYears) ||
      minYears < 0 ||
      (maxYears !== undefined &&
        (!Number.isFinite(maxYears) || maxYears < minYears))
    ) {
      return res.status(400).json({
        message: "Invalid experience range",
      });
    }

    // 10. Prepare compensation details
    let salaryData;
    let internshipData = {};

    if (jobType === "internship") {
      // Internship must not contain normal salary.
      if (salary !== undefined) {
        return res.status(400).json({
          message: "Salary details are not applicable to internships",
        });
      }

      if (
        typeof internshipDuration !== "string" ||
        !internshipDuration.trim()
      ) {
        return res.status(400).json({
          message: "Internship duration is required",
        });
      }

      if (typeof isPaid !== "boolean") {
        return res.status(400).json({
          message: "Please specify whether the internship is paid",
        });
      }

      if (isPaid) {
        const stipendValue = parseOptionalNumber(stipend);

        if (
          stipendValue === undefined ||
          !Number.isFinite(stipendValue) ||
          stipendValue < 0
        ) {
          return res.status(400).json({
            message: "A valid stipend is required for paid internships",
          });
        }

        internshipData = {
          internshipDuration: internshipDuration.trim(),
          isPaid: true,
          stipend: stipendValue,
        };
      } else {
        // Unpaid internship: no stipend.
        if (stipend !== undefined && stipend !== null && stipend !== "") {
          return res.status(400).json({
            message: "Unpaid internships must not include a stipend",
          });
        }

        internshipData = {
          internshipDuration: internshipDuration.trim(),
          isPaid: false,
        };
      }
    } else {
      // Non-internship jobs must not contain internship fields.
      if (
        internshipDuration !== undefined ||
        isPaid !== undefined ||
        stipend !== undefined
      ) {
        return res.status(400).json({
          message: "Internship details are only allowed for internships",
        });
      }

      // Salary is optional for regular jobs.
      if (salary !== undefined) {
        if (!salary || typeof salary !== "object" || Array.isArray(salary)) {
          return res.status(400).json({
            message: "Invalid salary details",
          });
        }

        const minSalary = parseOptionalNumber(salary.min);
        const maxSalary = parseOptionalNumber(salary.max);

        if (
          (minSalary !== undefined &&
            (!Number.isFinite(minSalary) || minSalary < 0)) ||
          (maxSalary !== undefined &&
            (!Number.isFinite(maxSalary) || maxSalary < 0)) ||
          (minSalary !== undefined &&
            maxSalary !== undefined &&
            minSalary > maxSalary)
        ) {
          return res.status(400).json({
            message: "Invalid salary range",
          });
        }

        if (
          salary.period !== undefined &&
          !["year", "month"].includes(salary.period)
        ) {
          return res.status(400).json({
            message: "Invalid salary period",
          });
        }

        // Do not save an empty salary object.
        if (minSalary !== undefined || maxSalary !== undefined) {
          salaryData = {
            min: minSalary,
            max: maxSalary,
            currency: "INR",
            period: salary.period || "year",
          };
        }
      }
    }

    // 11. Validate application deadline
    let deadline;

    if (applicationDeadline !== undefined && applicationDeadline !== "") {
      if (typeof applicationDeadline !== "string") {
        return res.status(400).json({
          message: "Invalid application deadline",
        });
      }

      // Date-only input is interpreted as the end of that calendar day.
      if (!/^\d{4}-\d{2}-\d{2}$/.test(applicationDeadline)) {
        return res.status(400).json({
          message: "Invalid application deadline format",
        });
      }

      const [year, month, day] = applicationDeadline.split("-").map(Number);

      deadline = new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999));

      // Reject impossible dates such as 2026-02-31.
      if (
        deadline.getUTCFullYear() !== year ||
        deadline.getUTCMonth() !== month - 1 ||
        deadline.getUTCDate() !== day ||
        deadline <= new Date()
      ) {
        return res.status(400).json({
          message: "Application deadline must be a valid future date",
        });
      }
    }

    // 12. Validate skills
    if (skills !== undefined && !Array.isArray(skills)) {
      return res.status(400).json({
        message: "Skills must be an array",
      });
    }

    if ((skills || []).some((skill) => typeof skill !== "string")) {
      return res.status(400).json({
        message: "Every skill must be a string",
      });
    }

    const cleanSkills = [
      ...new Set((skills || []).map((skill) => skill.trim()).filter(Boolean)),
    ];

    // 13. Create job
    const job = await Job.create({
      recruiter: req.user.userId,
      company,
      branch: selectedBranch?._id,

      title: title.trim(),
      description: description.trim(),
      skills: cleanSkills,

      jobType,
      workMode,

      experience: {
        minYears,
        maxYears,
      },

      ...(salaryData && { salary: salaryData }),

      ...internshipData,

      location: jobLocation,

      ...(deadline && {
        applicationDeadline: deadline,
      }),
    });

    return res.status(201).json({
      message: "Job created successfully",
      job,
    });
  } catch (error) {
    console.error("Create job error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Server error",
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
    } = req.body || {};

    // ==========================================
    // 1. FIND RECRUITER'S JOB
    // ==========================================

    const job = await Job.findOne({
      _id: id,
      recruiter: req.user.userId,
      status: { $ne: "deleted" },
    });

    if (!job) {
      return res.status(404).json({
        message: "Job not found or you are not authorized to update it.",
      });
    }

    // ==========================================
    // 2. VERIFY RECRUITER-COMPANY ASSOCIATION
    // ==========================================

    const recruiterProfile = await RecruiterProfile.findOne({
      user: req.user.userId,
    });

    if (
      !recruiterProfile ||
      !recruiterProfile.company ||
      recruiterProfile.company.toString() !== job.company.toString()
    ) {
      return res.status(403).json({
        message:
          "You cannot update this job because you are not associated with this company.",
      });
    }

    // ==========================================
    // 3. VALIDATE BASIC FIELDS
    // ==========================================

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          message: "Job title is required.",
        });
      }

      if (title.trim().length < 3 || title.trim().length > 100) {
        return res.status(400).json({
          message: "Job title must be between 3 and 100 characters.",
        });
      }

      job.title = title.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        return res.status(400).json({
          message: "Job description is required.",
        });
      }

      if (description.trim().length < 20) {
        return res.status(400).json({
          message: "Job description must contain at least 20 characters.",
        });
      }

      job.description = description.trim();
    }

    // ==========================================
    // 4. VALIDATE JOB TYPE AND WORK MODE
    // ==========================================

    const allowedJobTypes = [
      "full-time",
      "part-time",
      "internship",
      "contract",
    ];

    const allowedWorkModes = ["onsite", "hybrid", "remote"];

    const nextJobType = jobType ?? job.jobType;
    const nextWorkMode = workMode ?? job.workMode;

    if (!allowedJobTypes.includes(nextJobType)) {
      return res.status(400).json({
        message: "Please select a valid job type.",
      });
    }

    if (!allowedWorkModes.includes(nextWorkMode)) {
      return res.status(400).json({
        message: "Please select a valid work mode.",
      });
    }

    // ==========================================
    // 5. VALIDATE BRANCH
    // ==========================================

    if (nextWorkMode === "remote") {
      job.branch = null;
    } else {
      const selectedBranch = branch !== undefined ? branch : job.branch;

      if (!selectedBranch) {
        return res.status(400).json({
          message: "Please select a branch for onsite or hybrid jobs.",
        });
      }

      const existingBranch = await Branch.findOne({
        _id: selectedBranch,
        company: job.company,
        isActive: true,
        verificationStatus: "verified",
      });

      if (!existingBranch) {
        return res.status(400).json({
          message:
            "The selected branch is invalid, inactive, unverified, or does not belong to your company.",
        });
      }

      job.branch = existingBranch._id;
    }

    // ==========================================
    // 6. VALIDATE EXPERIENCE
    // ==========================================

    if (
      experience !== undefined &&
      (typeof experience !== "object" ||
        experience === null ||
        Array.isArray(experience))
    ) {
      return res.status(400).json({
        message: "Experience must be a valid object.",
      });
    }

    const nextMinExperience =
      experience?.minYears !== undefined
        ? Number(experience.minYears)
        : job.experience?.minYears;

    const nextMaxExperience =
      experience?.maxYears !== undefined
        ? Number(experience.maxYears)
        : job.experience?.maxYears;

    const validExperienceValue = (value) =>
      value !== undefined &&
      Number.isFinite(value) &&
      value >= 0 &&
      value <= 50;

    if (
      experience?.minYears !== undefined &&
      !validExperienceValue(nextMinExperience)
    ) {
      return res.status(400).json({
        message: "Minimum experience must be between 0 and 50 years.",
      });
    }

    if (
      experience?.maxYears !== undefined &&
      !validExperienceValue(nextMaxExperience)
    ) {
      return res.status(400).json({
        message: "Maximum experience must be between 0 and 50 years.",
      });
    }

    if (
      nextMinExperience !== undefined &&
      nextMaxExperience !== undefined &&
      nextMinExperience > nextMaxExperience
    ) {
      return res.status(400).json({
        message:
          "Minimum experience cannot be greater than maximum experience.",
      });
    }

    if (experience) {
      if (experience.minYears !== undefined) {
        job.experience.minYears = nextMinExperience;
      }

      if (experience.maxYears !== undefined) {
        job.experience.maxYears = nextMaxExperience;
      }
    }

    // ==========================================
    // 7. VALIDATE SALARY
    // ==========================================

    if (
      salary !== undefined &&
      (typeof salary !== "object" || salary === null || Array.isArray(salary))
    ) {
      return res.status(400).json({
        message: "Salary must be a valid object.",
      });
    }

    const nextMinSalary =
      salary?.min !== undefined ? Number(salary.min) : job.salary?.min;

    const nextMaxSalary =
      salary?.max !== undefined ? Number(salary.max) : job.salary?.max;

    const validSalaryValue = (value) =>
      value !== undefined &&
      Number.isFinite(value) &&
      value >= 0 &&
      value <= 1000000000;

    if (salary?.min !== undefined && !validSalaryValue(nextMinSalary)) {
      return res.status(400).json({
        message: "Minimum salary must be a valid non-negative amount.",
      });
    }

    if (salary?.max !== undefined && !validSalaryValue(nextMaxSalary)) {
      return res.status(400).json({
        message: "Maximum salary must be a valid non-negative amount.",
      });
    }

    if (
      nextMinSalary !== undefined &&
      nextMaxSalary !== undefined &&
      nextMinSalary > nextMaxSalary
    ) {
      return res.status(400).json({
        message: "Minimum salary cannot be greater than maximum salary.",
      });
    }

    if (salary) {
      if (salary.min !== undefined) {
        job.salary.min = nextMinSalary;
      }

      if (salary.max !== undefined) {
        job.salary.max = nextMaxSalary;
      }

      if (salary.currency !== undefined) {
        if (typeof salary.currency !== "string" || !salary.currency.trim()) {
          return res.status(400).json({
            message: "Please provide a valid salary currency.",
          });
        }

        job.salary.currency = salary.currency.trim().toUpperCase();
      }

      if (salary.period !== undefined) {
        const allowedPeriods = ["year", "month"];

        if (!allowedPeriods.includes(salary.period)) {
          return res.status(400).json({
            message: "Salary period must be either year or month.",
          });
        }

        job.salary.period = salary.period;
      }
    }

    // ==========================================
    // 8. VALIDATE SKILLS
    // ==========================================

    if (skills !== undefined) {
      if (!Array.isArray(skills) || skills.length === 0 || skills.length > 30) {
        return res.status(400).json({
          message: "Please provide between 1 and 30 required skills.",
        });
      }

      if (
        skills.some(
          (skill) =>
            typeof skill !== "string" ||
            !skill.trim() ||
            skill.trim().length > 50,
        )
      ) {
        return res.status(400).json({
          message:
            "Each skill must be a non-empty string containing no more than 50 characters.",
        });
      }

      job.skills = [...new Set(skills.map((skill) => skill.trim()))];
    }

    // ==========================================
    // 9. VALIDATE INTERNSHIP DETAILS
    // ==========================================

    if (nextJobType === "internship") {
      const nextDuration =
        internshipDuration !== undefined
          ? internshipDuration
          : job.internshipDuration;

      const nextIsPaid = isPaid !== undefined ? isPaid : job.isPaid;

      const nextStipend = stipend !== undefined ? Number(stipend) : job.stipend;

      if (typeof nextDuration !== "string" || !nextDuration.trim()) {
        return res.status(400).json({
          message: "Internship duration is required.",
        });
      }

      if (nextDuration.trim().length > 50) {
        return res.status(400).json({
          message: "Internship duration cannot exceed 50 characters.",
        });
      }

      if (typeof nextIsPaid !== "boolean") {
        return res.status(400).json({
          message: "Please specify whether the internship is paid or unpaid.",
        });
      }

      if (nextIsPaid) {
        if (
          !Number.isFinite(nextStipend) ||
          nextStipend < 0 ||
          nextStipend > 10000000
        ) {
          return res.status(400).json({
            message: "Please provide a valid internship stipend.",
          });
        }

        job.stipend = nextStipend;
      } else {
        job.stipend = undefined;
      }

      job.internshipDuration = nextDuration.trim();
      job.isPaid = nextIsPaid;
    } else {
      // Remove internship-specific fields
      job.stipend = undefined;
      job.internshipDuration = undefined;
      job.isPaid = undefined;
    }

    // ==========================================
    // 10. VALIDATE LOCATION
    // ==========================================

    if (location !== undefined) {
      if (
        typeof location !== "object" ||
        location === null ||
        Array.isArray(location)
      ) {
        return res.status(400).json({
          message: "Please provide a valid job location.",
        });
      }

      job.location = location;
    }

    // ==========================================
    // 11. VALIDATE APPLICATION DEADLINE
    // ==========================================

    if (applicationDeadline !== undefined) {
      const deadline = new Date(applicationDeadline);

      if (!applicationDeadline || Number.isNaN(deadline.getTime())) {
        return res.status(400).json({
          message: "Please provide a valid application deadline.",
        });
      }

      if (deadline <= new Date()) {
        return res.status(400).json({
          message: "Application deadline must be in the future.",
        });
      }

      job.applicationDeadline = deadline;
    }

    // ==========================================
    // 12. UPDATE JOB TYPE AND WORK MODE
    // ==========================================

    job.jobType = nextJobType;
    job.workMode = nextWorkMode;

    // ==========================================
    // 13. SAVE UPDATED JOB
    // ==========================================

    await job.save();

    return res.status(200).json({
      message: "Job updated successfully.",
      job,
    });
  } catch (error) {
    console.error("Update job error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "An unexpected error occurred while updating the job.",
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

    // 2. Verify recruiter is associated with this job's company
    const recruiterProfile = await RecruiterProfile.findOne({
      user: req.user.userId,
    });

    if (
      !recruiterProfile ||
      !recruiterProfile.company ||
      recruiterProfile.company.toString() !== job.company.toString()
    ) {
      return res.status(403).json({
        message:
          "You can't update this job because you are not associated with this company.",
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

    // 3. Search by title, description, skills or company name
    if (search) {
      // Find verified companies matching the search
      const matchingCompanies = await Company.find({
        verificationStatus: "verified",
        name: {
          $regex: search,
          $options: "i",
        },
      })
        .select("_id")
        .lean();

      const companyIds = matchingCompanies.map((company) => company._id);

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
        {
          company: {
            $in: companyIds,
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

// GET ALL ACTIVE JOBS OF A COMPANY WITH PAGINATION
const getCompanyJobs = async (req, res) => {
  try {
    const { companyId } = req.params;
    const { page: pageQuery, limit: limitQuery } = req.query;

    // 1. Validate Company ObjectId
    if (!mongoose.Types.ObjectId.isValid(companyId)) {
      return res.status(400).json({
        message: "Invalid company ID",
      });
    }

    // 2. Pagination values
    const page = Number(pageQuery ?? 1);
    const requestedLimit = Number(limitQuery ?? 10);

    // 3. Validate page
    if (!Number.isSafeInteger(page) || page < 1) {
      return res.status(400).json({
        message: "Page must be a positive integer",
      });
    }

    // 4. Validate limit
    if (!Number.isSafeInteger(requestedLimit) || requestedLimit < 1) {
      return res.status(400).json({
        message: "Limit must be a positive integer",
      });
    }

    // Maximum 50 jobs per request
    const limit = Math.min(requestedLimit, 50);

    // Calculate records to skip
    const skip = (page - 1) * limit;

    // 5. Check company exists and is verified
    const company = await Company.findOne({
      _id: companyId,
      verificationStatus: "verified",
    }).select("_id");

    if (!company) {
      return res.status(404).json({
        message: "Company not found",
      });
    }

    // 6. Active and non-suspended jobs only
    const filter = {
      company: companyId,
      status: "active",
      moderationStatus: { $ne: "suspended" },
    };

    // 7. Fetch total count and paginated jobs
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

    // 8. Calculate total pages
    const totalPages = Math.ceil(totalCount / limit);

    // 9. Send response
    res.status(200).json({
      message: "Company jobs retrieved successfully",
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
