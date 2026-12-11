// Test setup file
const mongoose = require("mongoose");

// Set test environment variables
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-jwt-secret-key-for-testing-only";
// Use the same MongoDB URI as the main app for testing
// If you want a separate test database, change the database name in the URI
process.env.MONGODB_URI = "mongodb+srv://mallaiahchowdhary2432_db_user:1U1gGuzs3ogZ0YY0@careertrack.g6fv6qc.mongodb.net/careertrack-test?retryWrites=true&w=majority";

// Increase timeout for database operations
jest.setTimeout(60000);

// Global test utilities
global.testUser = {
  name: "Test User",
  email: "test@example.com",
  password: "password123"
};

global.testApplication = {
  company: "Test Company",
  role: "Software Engineer",
  location: "Remote",
  jobType: "Full-time",
  salary: "$100,000 - $150,000",
  jobDescription: "Test job description",
  jobUrl: "https://example.com/job",
  status: "Applied",
  appliedDate: new Date().toISOString().split('T')[0],
  notes: "Test notes"
};

global.testInterview = {
  applicationId: null, // Will be set during tests
  company: "Test Company",
  round: "Technical Round 1",
  date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
  time: "10:00",
  duration: 60,
  type: "Video",
  meetingLink: "https://meet.google.com/test",
  location: "",
  notes: "Test interview notes",
  status: "Scheduled"
};

global.testTask = {
  applicationId: null, // Will be set during tests
  title: "Test Preparation Task",
  description: "Test task description",
  priority: "High",
  dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
  category: "Technical"
};