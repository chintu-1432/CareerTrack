
const express = require("express");
const mongoose = require("mongoose");
const Application = require("../models/Application");
const Notification = require("../models/Notification");
const auth = require("../middleware/auth");

const router = express.Router();

// Protect all application routes
router.use(auth);

// Helper: Create notification without affecting application operations
const createNotification = async (data) => {
  try {
    await Notification.create(data);
  } catch (error) {
    console.error("Notification creation error:", error.message);
  }
};

// CREATE - Add a new application
router.post("/", async (req, res) => {
  try {
    const {
      company,
      role,
      location,
      jobType,
      salary,
      jobDescription,
      jobUrl,
      status,
      appliedDate,
      interviewDate,
      notes
    } = req.body;

    if (!company?.trim() || !role?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Company and role are required"
      });
    }

    // Validate job URL if provided
    if (jobUrl && !/^https?:\/\/.+/.test(jobUrl)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job URL format"
      });
    }

    const application = await Application.create({
      userId: req.userId,
      company: company.trim(),
      role: role.trim(),
      location: location?.trim() || "Not specified",
      jobType: jobType || "Full-time",
      salary: salary?.trim() || "",
      jobDescription: jobDescription?.trim() || "",
      jobUrl: jobUrl?.trim() || "",
      status: status || "Applied",
      appliedDate: appliedDate ? new Date(appliedDate) : new Date(),
      interviewDate: interviewDate ? new Date(interviewDate) : null,
      notes: notes?.trim() || ""
    });

    // Create notification
    await createNotification({
      user: req.userId,
      title: "Application Added",
      message: `Your application for ${application.role} at ${application.company} was added successfully.`,
      type: "application",
      link: "/applications"
    });

    res.status(201).json({
      success: true,
      message: "Application added successfully",
      application
    });

  } catch (error) {
    console.error("Create application error:", error.message);

    res.status(400).json({
      success: false,
      message: "Unable to create application"
    });
  }
});


// READ - Get a single application
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID"
      });
    }

    const application = await Application.findOne({
      _id: id,
      userId: req.userId
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    res.status(200).json({
      success: true,
      application
    });

  } catch (error) {
    console.error("Get application error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch application"
    });
  }
});


// READ - Get logged-in user's applications with search, filter, sort, pagination
router.get("/", async (req, res) => {
  try {
    const {
      search,
      status,
      jobType,
      sort = "-createdAt",
      page = 1,
      limit = 10
    } = req.query;

    const filter = { userId: req.userId };

    // Search by company, role, or location
    if (search?.trim()) {
      const searchRegex = new RegExp(search.trim(), "i");

      filter.$or = [
        { company: searchRegex },
        { role: searchRegex },
        { location: searchRegex }
      ];
    }

    // Filter by status
    if (status) {
      const allowedStatuses = [
        "Applied",
        "Assessment",
        "Interview",
        "Selected",
        "Rejected"
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid application status"
        });
      }

      filter.status = status;
    }

    // Filter by job type
    if (jobType) {
      const allowedJobTypes = [
        "Full-time",
        "Part-time",
        "Contract",
        "Internship",
        "Remote"
      ];

      if (!allowedJobTypes.includes(jobType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid job type"
        });
      }

      filter.jobType = jobType;
    }

    // Parse pagination
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 10));
    const skip = (pageNum - 1) * limitNum;

    // Parse sort
    const allowedSortFields = {
      "createdAt": "createdAt",
      "-createdAt": "-createdAt",
      "appliedDate": "appliedDate",
      "-appliedDate": "-appliedDate",
      "company": "company",
      "-company": "-company"
    };

    const sortOption = allowedSortFields[sort] || "-createdAt";

    // Execute queries
    const [applications, totalCount] = await Promise.all([
      Application.find(filter)
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),

      Application.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      count: applications.length,
      totalCount,
      totalPages: Math.ceil(totalCount / limitNum),
      currentPage: pageNum,
      applications
    });

  } catch (error) {
    console.error("Get applications error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch applications"
    });
  }
});


// UPDATE - Edit an application
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID"
      });
    }

    const allowedFields = [
      "company",
      "role",
      "location",
      "jobType",
      "salary",
      "jobDescription",
      "jobUrl",
      "status",
      "appliedDate",
      "interviewDate",
      "notes"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (
      updates.company !== undefined &&
      (typeof updates.company !== "string" ||
        !updates.company.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Company name cannot be empty"
      });
    }

    if (
      updates.role !== undefined &&
      (typeof updates.role !== "string" ||
        !updates.role.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Job role cannot be empty"
      });
    }

    // Validate job URL if provided
    if (
      updates.jobUrl !== undefined &&
      updates.jobUrl &&
      !/^https?:\/\/.+/.test(updates.jobUrl)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid job URL format"
      });
    }

    // Trim string fields
    const stringFields = [
      "company",
      "role",
      "location",
      "jobType",
      "salary",
      "jobDescription",
      "jobUrl",
      "status",
      "notes"
    ];

    stringFields.forEach(field => {
      if (updates[field] !== undefined) {
        updates[field] = updates[field]?.trim();
      }
    });

    // Convert date fields
    if (updates.appliedDate !== undefined && updates.appliedDate) {
      updates.appliedDate = new Date(updates.appliedDate);
    }

    if (updates.interviewDate !== undefined) {
      updates.interviewDate = updates.interviewDate
        ? new Date(updates.interviewDate)
        : null;
    }

    // Get existing application before updating
    const existingApplication = await Application.findOne({
      _id: id,
      userId: req.userId
    });

    if (!existingApplication) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    const previousStatus = existingApplication.status;

    // Update application
    const application = await Application.findOneAndUpdate(
      {
        _id: id,
        userId: req.userId
      },
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    // Create notification only when status actually changes
    if (
      updates.status !== undefined &&
      previousStatus !== application.status
    ) {
      await createNotification({
        user: req.userId,
        title: "Application Status Updated",
        message: `${application.company} - ${application.role}: status changed from ${previousStatus} to ${application.status}.`,
        type: "application",
        link: "/applications"
      });
    }

    res.status(200).json({
      success: true,
      message: "Application updated successfully",
      application
    });

  } catch (error) {
    console.error("Update application error:", error.message);

    res.status(400).json({
      success: false,
      message: "Unable to update application"
    });
  }
});


// DELETE - Remove an application
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID"
      });
    }

    const application = await Application.findOneAndDelete({
      _id: id,
      userId: req.userId
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Application deleted successfully"
    });

  } catch (error) {
    console.error("Delete application error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to delete application"
    });
  }
});

module.exports = router;
