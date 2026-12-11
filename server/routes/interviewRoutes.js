const express = require("express");
const mongoose = require("mongoose");
const Interview = require("../models/Interview");
const Application = require("../models/Application");
const auth = require("../middleware/auth");

const router = express.Router();

// Protect all interview routes
router.use(auth);

// CREATE - Add a new interview
router.post("/", async (req, res) => {
  try {
    const {
      applicationId,
      company,
      round,
      date,
      time,
      duration,
      type,
      meetingLink,
      location,
      notes,
      status
    } = req.body;

    if (!applicationId || !company?.trim() || !round?.trim() || !date || !time) {
      return res.status(400).json({
        success: false,
        message: "Application ID, company, round, date, and time are required"
      });
    }

    if (!mongoose.isValidObjectId(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID"
      });
    }

    // Verify the application belongs to the user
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

    // Validate meeting link if provided
    if (meetingLink && !/^https?:\/\/.+/.test(meetingLink)) {
      return res.status(400).json({
        success: false,
        message: "Invalid meeting link format"
      });
    }

    const interview = await Interview.create({
      userId: req.userId,
      applicationId,
      company: company.trim(),
      round: round.trim(),
      date: new Date(date),
      time: time.trim(),
      duration: duration || 60,
      type: type || "Video",
      meetingLink: meetingLink?.trim() || "",
      location: location?.trim() || "",
      notes: notes?.trim() || "",
      status: status || "Scheduled"
    });

    res.status(201).json({
      success: true,
      message: "Interview scheduled successfully",
      interview
    });

  } catch (error) {
    console.error("Create interview error:", error.message);

    res.status(400).json({
      success: false,
      message: "Unable to schedule interview"
    });
  }
});

// READ - Get logged-in user's interviews with search, filter, sort, pagination
router.get("/", async (req, res) => {
  try {
    const {
      search,
      status,
      type,
      applicationId,
      upcoming,
      sort = "date",
      page = 1,
      limit = 10
    } = req.query;

    const filter = { userId: req.userId };

    // Search by company, round, or notes
    if (search?.trim()) {
      const searchRegex = new RegExp(search.trim(), "i");
      filter.$or = [
        { company: searchRegex },
        { round: searchRegex },
        { notes: searchRegex }
      ];
    }

    // Filter by status
    if (status) {
      const allowedStatuses = ["Scheduled", "Completed", "Cancelled", "Rescheduled"];
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid interview status"
        });
      }
      filter.status = status;
    }

    // Filter by type
    if (type) {
      const allowedTypes = ["Phone", "Video", "In-person", "Technical", "HR", "Other"];
      if (!allowedTypes.includes(type)) {
        return res.status(400).json({
          success: false,
          message: "Invalid interview type"
        });
      }
      filter.type = type;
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

    // Upcoming only
    if (upcoming === "true") {
      filter.date = { $gte: new Date() };
      filter.status = { $in: ["Scheduled", "Rescheduled"] };
    }

    // Parse pagination
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    // Parse sort
    const allowedSortFields = {
      "date": "date",
      "-date": "-date",
      "company": "company",
      "-company": "-company",
      "createdAt": "createdAt",
      "-createdAt": "-createdAt"
    };
    const sortOption = allowedSortFields[sort] || "date";

    // Execute queries
    const [interviews, totalCount] = await Promise.all([
      Interview.find(filter)
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum)
        .populate("applicationId", "company role"),
      Interview.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      count: interviews.length,
      totalCount,
      totalPages: Math.ceil(totalCount / limitNum),
      currentPage: pageNum,
      interviews
    });

  } catch (error) {
    console.error("Get interviews error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch interviews"
    });
  }
});

// READ - Get a single interview
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID"
      });
    }

    const interview = await Interview.findOne({
      _id: id,
      userId: req.userId
    }).populate("applicationId", "company role");

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found"
      });
    }

    res.status(200).json({
      success: true,
      interview
    });

  } catch (error) {
    console.error("Get interview error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch interview"
    });
  }
});

// UPDATE - Edit an interview
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID"
      });
    }

    const allowedFields = [
      "applicationId",
      "company",
      "round",
      "date",
      "time",
      "duration",
      "type",
      "meetingLink",
      "location",
      "notes",
      "status"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    // Validate required fields if provided
    if (updates.company !== undefined &&
        (typeof updates.company !== "string" || !updates.company.trim())) {
      return res.status(400).json({
        success: false,
        message: "Company name cannot be empty"
      });
    }

    if (updates.round !== undefined &&
        (typeof updates.round !== "string" || !updates.round.trim())) {
      return res.status(400).json({
        success: false,
        message: "Interview round cannot be empty"
      });
    }

    // Validate meeting link if provided
    if (updates.meetingLink !== undefined && updates.meetingLink && !/^https?:\/\/.+/.test(updates.meetingLink)) {
      return res.status(400).json({
        success: false,
        message: "Invalid meeting link format"
      });
    }

    if (updates.date) updates.date = new Date(updates.date);
    if (updates.company) updates.company = updates.company.trim();
    if (updates.round) updates.round = updates.round.trim();
    if (updates.time) updates.time = updates.time.trim();
    if (updates.type) updates.type = updates.type.trim();
    if (updates.meetingLink) updates.meetingLink = updates.meetingLink.trim();
    if (updates.location) updates.location = updates.location.trim();
    if (updates.notes) updates.notes = updates.notes.trim();
    if (updates.status) updates.status = updates.status.trim();
    if (updates.duration) updates.duration = parseInt(updates.duration) || 60;

    // If applicationId is being updated, verify it belongs to the user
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

    const interview = await Interview.findOneAndUpdate(
      {
        _id: id,
        userId: req.userId
      },
      updates,
      {
        new: true,
        runValidators: true
      }
    ).populate("applicationId", "company role");

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Interview updated successfully",
      interview
    });

  } catch (error) {
    console.error("Update interview error:", error.message);

    res.status(400).json({
      success: false,
      message: "Unable to update interview"
    });
  }
});

// DELETE - Remove an interview
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID"
      });
    }

    const interview = await Interview.findOneAndDelete({
      _id: id,
      userId: req.userId
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Interview deleted successfully"
    });

  } catch (error) {
    console.error("Delete interview error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to delete interview"
    });
  }
});

module.exports = router;