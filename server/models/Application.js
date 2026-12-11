
const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    company: {
      type: String,
      required: true,
      trim: true
    },

    role: {
      type: String,
      required: true,
      trim: true
    },

    location: {
      type: String,
      default: "Not specified",
      trim: true
    },

    jobType: {
      type: String,
      enum: ["Full-time", "Part-time", "Contract", "Internship", "Remote"],
      default: "Full-time"
    },

    salary: {
      type: String,
      default: "",
      trim: true
    },

    jobDescription: {
      type: String,
      default: "",
      trim: true
    },

    jobUrl: {
      type: String,
      default: "",
      trim: true
    },

    status: {
      type: String,
      enum: ["Applied", "Assessment", "Interview", "Selected", "Rejected"],
      default: "Applied"
    },

    appliedDate: {
      type: Date,
      default: Date.now
    },

    interviewDate: {
      type: Date,
      default: null
    },

    notes: {
      type: String,
      default: "",
      trim: true
    }
  },
  {
    timestamps: true
  }
);

// Compound index for efficient querying
applicationSchema.index({ userId: 1, status: 1 });
applicationSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model(
  "Application",
  applicationSchema
);
