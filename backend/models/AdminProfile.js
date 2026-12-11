const mongoose = require("mongoose");

const adminProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    profileImage: {
      type: String,
      default: "",
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    designation: {
      type: String,
      trim: true,
      default: "Administrator",
    },

    department: {
      type: String,
      trim: true,
      default: "Administration",
    },

    bio: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },

    location: {
      city: {
        type: String,
        trim: true,
        default: "",
      },
      country: {
        type: String,
        trim: true,
        default: "India",
      },
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("AdminProfile", adminProfileSchema);
