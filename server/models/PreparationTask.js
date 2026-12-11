const mongoose = require("mongoose");

const preparationTaskSchema = new mongoose.Schema(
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
      default: null
    },

    interviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Interview",
      default: null
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      default: "",
      trim: true
    },

    priority: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Medium"
    },

    dueDate: {
      type: Date,
      default: null
    },

    completed: {
      type: Boolean,
      default: false
    },

    completedAt: {
      type: Date,
      default: null
    },

    category: {
      type: String,
      enum: ["Research", "Technical", "Behavioral", "System Design", "Company", "Other"],
      default: "Other"
    }
  },
  {
    timestamps: true
  }
);

// Compound indexes
preparationTaskSchema.index({ userId: 1, dueDate: 1 });
preparationTaskSchema.index({ userId: 1, completed: 1 });
preparationTaskSchema.index({ userId: 1, priority: 1 });
preparationTaskSchema.index({ userId: 1, applicationId: 1 });

module.exports = mongoose.model("PreparationTask", preparationTaskSchema);