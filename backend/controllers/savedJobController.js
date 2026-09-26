const mongoose = require("mongoose");

const SavedJob = require("../models/SavedJob");
const Job = require("../models/Job");


// SAVE JOB
const saveJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    // 1. Validate job ID
    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID",
      });
    }

    // 2. Find active job
    const job = await Job.findOne({
      _id: jobId,
      status: "active",
    });

    if (!job) {
      return res.status(404).json({
        message: "Active job not found",
      });
    }

    // 3. Check if already saved
    const existingSavedJob = await SavedJob.findOne({
      user: req.user.userId,
      job: jobId,
    });

    if (existingSavedJob) {
      return res.status(400).json({
        message: "Job already saved",
      });
    }

    // 4. Create saved job
    const savedJob = await SavedJob.create({
      user: req.user.userId,
      job: jobId,
    });

    res.status(201).json({
      message: "Job saved successfully",
      savedJob,
    });

  } catch (error) {

    // Duplicate key protection
    if (error.code === 11000) {
      return res.status(400).json({
        message: "Job already saved",
      });
    }

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};


// GET MY SAVED JOBS
const getMySavedJobs = async (req, res) => {
  try {

    const savedJobs = await SavedJob.find({
      user: req.user.userId,
    })
      .populate({
        path: "job",
        populate: [
          {
            path: "company",
            select: "name logo",
          },
          {
            path: "branch",
            select: "name city state",
          },
        ],
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Saved jobs fetched successfully",
      count: savedJobs.length,
      savedJobs,
    });

  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};


// REMOVE SAVED JOB
const removeSavedJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    // 1. Validate job ID
    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID",
      });
    }

    // 2. Find user's saved job
    const savedJob = await SavedJob.findOne({
      user: req.user.userId,
      job: jobId,
    });

    if (!savedJob) {
      return res.status(404).json({
        message: "Job is not saved",
      });
    }

    // 3. Delete
    await savedJob.deleteOne();

    res.status(200).json({
      message: "Job removed from saved jobs",
    });

  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};


module.exports = {
  saveJob,
  getMySavedJobs,
  removeSavedJob,
};