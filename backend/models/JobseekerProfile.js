const mongoose = require("mongoose");

// ==========================================
// EDUCATION DETAILS
// ==========================================

const educationSchema = new mongoose.Schema({
  institutionName: {
    type: String,
    trim: true,
  },

  degree: {
    type: String,
    trim: true,
  },

  fieldOfStudy: {
    type: String,
    trim: true,
  },

  specialization: {
    type: String,
    trim: true,
  },

  startYear: {
    type: Number,
  },

  endYear: {
    type: Number,
  },

  currentlyStudying: {
    type: Boolean,
    default: false,
  },

  grade: {
    type: String,
    trim: true,
  },

  description: {
    type: String,
    trim: true,
  },
});

// ==========================================
// WORK EXPERIENCE
// ==========================================

const experienceSchema = new mongoose.Schema({
  jobTitle: {
    type: String,
    trim: true,
  },

  companyName: {
    type: String,
    trim: true,
  },

  employmentType: {
    type: String,
    enum: ["full-time", "part-time", "internship", "contract", "freelance"],
  },

  workMode: {
    type: String,
    enum: ["onsite", "hybrid", "remote"],
  },

  startDate: {
    type: Date,
  },

  endDate: {
    type: Date,
  },

  currentlyWorking: {
    type: Boolean,
    default: false,
  },

  description: {
    type: String,
    trim: true,
  },
});

// ==========================================
// PROJECTS
// ==========================================

const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    trim: true,
  },

  description: {
    type: String,
    trim: true,
  },

  technologies: {
    type: [String],
    default: [],
  },

  projectUrl: {
    type: String,
    trim: true,
  },

  githubUrl: {
    type: String,
    trim: true,
  },
});

// ==========================================
// SOCIAL AND PROFESSIONAL LINKS
// ==========================================

const socialLinksSchema = new mongoose.Schema(
  {
    linkedin: {
      type: String,
      trim: true,
    },

    github: {
      type: String,
      trim: true,
    },

    portfolio: {
      type: String,
      trim: true,
    },

    website: {
      type: String,
      trim: true,
    },
  },
  {
    _id: false,
  },
);

// ==========================================
// MAIN JOBSEEKER PROFILE
// ==========================================

const jobseekerProfileSchema = new mongoose.Schema(
  {
    // User Reference
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    // Basic Information
    phone: {
      type: String,
      trim: true,
    },

    profileImage: {
      type: String,
    },

    // Professional Summary
    headline: {
      type: String,
      trim: true,
    },

    about: {
      type: String,
      trim: true,
    },

    skills: {
      type: [String],
      default: [],
    },

    // Resume
    resume: {
      type: String,
    },

    // Location
    location: {
      city: {
        type: String,
        trim: true,
      },

      state: {
        type: String,
        trim: true,
      },

      country: {
        type: String,
        trim: true,
      },

      geo: {
        type: {
          type: String,
          enum: ["Point"],
        },

        coordinates: {
          type: [Number],
        },
      },
    },

    // Multiple Education Records
    education: {
      type: [educationSchema],
      default: [],
    },

    // Multiple Work Experience Records
    experience: {
      type: [experienceSchema],
      default: [],
    },

    // Multiple Projects
    projects: {
      type: [projectSchema],
      default: [],
    },

    // Social Links
    socialLinks: {
      type: socialLinksSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  },
);

// ==========================================
// GEO LOCATION INDEX
// ==========================================

jobseekerProfileSchema.index({
  "location.geo": "2dsphere",
});

// ==========================================
// MODEL EXPORT
// ==========================================

module.exports = mongoose.model("JobseekerProfile", jobseekerProfileSchema);
