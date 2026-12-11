const express = require("express");
const mongoose = require("mongoose");
const PreparationTask = require("../models/PreparationTask");
const Application = require("../models/Application");
const Interview = require("../models/Interview");
const auth = require("../middleware/auth");

const router = express.Router();

// Protect all preparation task routes
router.use(auth);

// CREATE - Add a new preparation task
router.post("/", async (req, res) => {
  try {
    const {
      applicationId,
      interviewId,
      title,
      description,
      priority,
      dueDate,
      category
    } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Task title is required"
      });
    }

    // Verify application belongs to user if provided
    if (applicationId) {
      if (!mongoose.isValidObjectId(applicationId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid application ID"
        });
      }

      const application = await Application.findOne({
        _id: applicationId,
        userId: req.userId
      });

      if (!application) {
        return res.status(404).json({
          success: false,
          message: "Application not found"
        });
      }
    }

    // Verify interview belongs to user if provided
    if (interviewId) {
      if (!mongoose.isValidObjectId(interviewId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid interview ID"
        });
      }

      const interview = await Interview.findOne({
        _id: interviewId,
        userId: req.userId
      });

      if (!interview) {
        return res.status(404).json({
          success: false,
          message: "Interview not found"
        });
      }
    }

    const task = await PreparationTask.create({
      userId: req.userId,
      applicationId: applicationId || null,
      interviewId: interviewId || null,
      title: title.trim(),
      description: description?.trim() || "",
      priority: priority || "Medium",
      dueDate: dueDate ? new Date(dueDate) : null,
      category: category || "Other"
    });

    res.status(201).json({
      success: true,
      message: "Preparation task created successfully",
      task
    });

  } catch (error) {
    console.error("Create preparation task error:", error.message);

    res.status(400).json({
      success: false,
      message: "Unable to create preparation task"
    });
  }
});

// READ - Get logged-in user's preparation tasks with search, filter, sort, pagination
router.get("/", async (req, res) => {
  try {
    const {
      search,
      status,
      applicationId,
      interviewId,
      priority,
      category,
      overdue,
      upcoming,
      sort = "dueDate",
      page = 1,
      limit = 10
    } = req.query;

    const filter = { userId: req.userId };

    // Search by title or description
    if (search?.trim()) {
      const searchRegex = new RegExp(search.trim(), "i");
      filter.$or = [
        { title: searchRegex },
        { description: searchRegex }
      ];
    }

    // Filter by status
    if (status === "completed") {
      filter.completed = true;
    } else if (status === "pending") {
      filter.completed = false;
    }

    // Filter by application
    if (applicationId) {
      if (!mongoose.isValidObjectId(applicationId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid application ID"
        });
      }
      filter.applicationId = applicationId;
    }

    // Filter by interview
    if (interviewId) {
      if (!mongoose.isValidObjectId(interviewId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid interview ID"
        });
      }
      filter.interviewId = interviewId;
    }

    // Filter by priority
    if (priority) {
      const allowedPriorities = ["Low", "Medium", "High", "Critical"];
      if (!allowedPriorities.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid priority"
        });
      }
      filter.priority = priority;
    }

    // Filter by category
    if (category) {
      const allowedCategories = ["Research", "Technical", "Behavioral", "System Design", "Company", "Other"];
      if (!allowedCategories.includes(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category"
        });
      }
      filter.category = category;
    }

    // Overdue
    if (overdue === "true") {
      filter.completed = false;
      filter.dueDate = { $lt: new Date() };
    }

    // Upcoming
    if (upcoming === "true") {
      filter.completed = false;
      filter.dueDate = { $gte: new Date() };
    }

    // Parse pagination
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    // Parse sort
    const allowedSortFields = {
      "dueDate": "dueDate",
      "-dueDate": "-dueDate",
      "priority": { priority: -1, dueDate: 1 },
      "createdAt": "createdAt",
      "-createdAt": "-createdAt"
    };
    const sortOption = allowedSortFields[sort] || "dueDate";

    // Execute queries
    const [tasks, totalCount] = await Promise.all([
      PreparationTask.find(filter)
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum)
        .populate("applicationId", "company role")
        .populate("interviewId", "company round date"),
      PreparationTask.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      count: tasks.length,
      totalCount,
      totalPages: Math.ceil(totalCount / limitNum),
      currentPage: pageNum,
      tasks
    });

  } catch (error) {
    console.error("Get preparation tasks error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch preparation tasks"
    });
  }
});

// READ - Get a single preparation task
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID"
      });
    }

    const task = await PreparationTask.findOne({
      _id: id,
      userId: req.userId
    })
      .populate("applicationId", "company role")
      .populate("interviewId", "company round date");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Preparation task not found"
      });
    }

    res.status(200).json({
      success: true,
      task
    });

  } catch (error) {
    console.error("Get preparation task error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch preparation task"
    });
  }
});

// UPDATE - Edit a preparation task
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID"
      });
    }

    const allowedFields = [
      "applicationId",
      "interviewId",
      "title",
      "description",
      "priority",
      "dueDate",
      "completed",
      "category"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    // Validate required fields if provided
    if (updates.title !== undefined &&
        (typeof updates.title !== "string" || !updates.title.trim())) {
      return res.status(400).json({
        success: false,
        message: "Task title cannot be empty"
      });
    }

    if (updates.title) updates.title = updates.title.trim();
    if (updates.description) updates.description = updates.description.trim();
    if (updates.priority) updates.priority = updates.priority.trim();
    if (updates.category) updates.category = updates.category.trim();
    if (updates.dueDate !== undefined && updates.dueDate !== null) {
      updates.dueDate = new Date(updates.dueDate);
    }
    if (updates.dueDate === null || updates.dueDate === "") {
      updates.dueDate = null;
    }

    // Handle completion status
    if (updates.completed !== undefined) {
      if (updates.completed === true) {
        updates.completedAt = new Date();
      } else {
        updates.completedAt = null;
      }
    }

    // Verify application belongs to user if provided
    if (updates.applicationId) {
      if (!mongoose.isValidObjectId(updates.applicationId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid application ID"
        });
      }

      const application = await Application.findOne({
        _id: updates.applicationId,
        userId: req.userId
      });

      if (!application) {
        return res.status(404).json({
          success: false,
          message: "Application not found"
        });
      }
    }

    // Verify interview belongs to user if provided
    if (updates.interviewId) {
      if (!mongoose.isValidObjectId(updates.interviewId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid interview ID"
        });
      }

      const interview = await Interview.findOne({
        _id: updates.interviewId,
        userId: req.userId
      });

      if (!interview) {
        return res.status(404).json({
          success: false,
          message: "Interview not found"
        });
      }
    }

    const task = await PreparationTask.findOneAndUpdate(
      {
        _id: id,
        userId: req.userId
      },
      updates,
      {
        new: true,
        runValidators: true
      }
    )
      .populate("applicationId", "company role")
      .populate("interviewId", "company round date");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Preparation task not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Preparation task updated successfully",
      task
    });

  } catch (error) {
    console.error("Update preparation task error:", error.message);

    res.status(400).json({
      success: false,
      message: "Unable to update preparation task"
    });
  }
});

// DELETE - Remove a preparation task
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID"
      });
    }

    const task = await PreparationTask.findOneAndDelete({
      _id: id,
      userId: req.userId
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Preparation task not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Preparation task deleted successfully"
    });

  } catch (error) {
    console.error("Delete preparation task error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to delete preparation task"
    });
  }
});

module.exports = router;