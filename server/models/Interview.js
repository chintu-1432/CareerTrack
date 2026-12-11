const mongoose = require("mongoose");

const interviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true
    },

    company: {
      type: String,
      required: true,
      trim: true
    },

    round: {
      type: String,
      required: true,
      trim: true
    },

    date: {
      type: Date,
      required: true
    },

    time: {
      type: String,
      required: true,
      trim: true
    },

    duration: {
      type: Number,
      default: 60
    },

    type: {
      type: String,
      enum: ["Phone", "Video", "In-person", "Technical", "HR", "Other"],
      default: "Video"
    },

    meetingLink: {
      type: String,
      default: "",
      trim: true
    },

    location: {
      type: String,
      default: "",
      trim: true
    },

    notes: {
      type: String,
      default: "",
      trim: true
    },

    status: {
      type: String,
      enum: ["Scheduled", "Completed", "Cancelled", "Rescheduled"],
      default: "Scheduled"
    }
  },
  {
    timestamps: true
  }
);

// Compound indexes
interviewSchema.index({ userId: 1, date: 1 });
interviewSchema.index({ userId: 1, applicationId: 1 });
interviewSchema.index({ userId: 1, status: 1 });

module.exports = mongoose.model("Interview", interviewSchema);