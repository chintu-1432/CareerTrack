
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const interviewRoutes = require("./routes/interviewRoutes");
const preparationTaskRoutes = require("./routes/preparationTaskRoutes");
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);
// Application routes
app.use("/api/applications", applicationRoutes);
// Interview routes
app.use("/api/interviews", interviewRoutes);
// Preparation Task routes
app.use("/api/preparation-tasks", preparationTaskRoutes);

app.use('/api/notifications', notificationRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CareerTrack API is running!"
  });
});

// Export app for testing
module.exports = app;

// Start server only if not in test environment
if (process.env.NODE_ENV !== "test") {
  // MongoDB connection
  mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
      console.log("MongoDB connected successfully");

      app.listen(process.env.PORT || 5000, () => {
        console.log("Server running on port 5000");
      });
    })
    .catch((error) => {
      console.error("MongoDB connection failed:", error.message);
      process.exit(1);
    });
}
