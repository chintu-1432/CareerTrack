const request = require("supertest");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const app = require("../server");
const User = require("../models/User");
const Application = require("../models/Application");
const Interview = require("../models/Interview");

let server;
let testUser;
let otherUser;
let authToken;
let otherAuthToken;
let testApplication;
let otherApplication;
let testInterview;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/careertrack-test");
  server = app.listen(0);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  server.close();
});

  beforeEach(async () => {
    await User.deleteMany({});
    await Application.deleteMany({});
    await Interview.deleteMany({});

    // Create test users
    const hashedPassword = await bcrypt.hash("password123", 10);
    testUser = await User.create({
      name: "Test User",
      email: "test@example.com",
      password: hashedPassword
    });

    otherUser = await User.create({
      name: "Other User",
      email: "other@example.com",
      password: hashedPassword
    });

    // Generate auth tokens
    authToken = jwt.sign(
      { userId: testUser._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    otherAuthToken = jwt.sign(
      { userId: otherUser._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // Create test applications
    testApplication = await Application.create({
      userId: testUser._id,
      company: "Test Company",
      role: "Software Engineer",
      status: "Applied"
    });

    otherApplication = await Application.create({
      userId: otherUser._id,
      company: "Other Company",
      role: "Manager",
      status: "Applied"
    });

    // Create test interview
    testInterview = await Interview.create({
      userId: testUser._id,
      applicationId: testApplication._id,
      company: "Test Company",
      round: "Technical Round 1",
      date: new Date(Date.now() + 86400000), // Tomorrow
      time: "10:00",
      duration: 60,
      type: "Video",
      meetingLink: "https://meet.google.com/test",
      status: "Scheduled"
    });
  });

  describe("POST /api/interviews", () => {
    it("should create a new interview successfully", async () => {
      const response = await request(server)
        .post("/api/interviews")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          applicationId: testApplication._id,
          company: "New Company",
          round: "HR Round",
          date: new Date(Date.now() + 172800000).toISOString().split('T')[0], // Day after tomorrow
          time: "14:00",
          duration: 45,
          type: "Phone",
          meetingLink: "https://meet.google.com/hr",
          location: "",
          notes: "HR interview notes",
          status: "Scheduled"
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Interview scheduled successfully");
      expect(response.body.interview).toBeDefined();
      expect(response.body.interview.company).toBe("New Company");
      expect(response.body.interview.userId).toBe(testUser._id.toString());
    });

    it("should reject creation without required fields", async () => {
      const response = await request(server)
        .post("/api/interviews")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          company: "Test Company"
          // missing applicationId, round, date, time
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Application ID, company, round, date, and time are required");
    });

    it("should reject creation with invalid application ID", async () => {
      const response = await request(server)
        .post("/api/interviews")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          applicationId: "invalid-id",
          company: "Test Company",
          round: "Technical",
          date: new Date().toISOString().split('T')[0],
          time: "10:00"
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Invalid application ID");
    });

    it("should reject creation with other user's application", async () => {
      const response = await request(server)
        .post("/api/interviews")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          applicationId: otherApplication._id,
          company: "Other Company",
          round: "Technical",
          date: new Date().toISOString().split('T')[0],
          time: "10:00"
        })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Application not found");
    });

    it("should reject creation with invalid meeting link", async () => {
      const response = await request(server)
        .post("/api/interviews")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          applicationId: testApplication._id,
          company: "Test Company",
          round: "Technical",
          date: new Date().toISOString().split('T')[0],
          time: "10:00",
          meetingLink: "invalid-url"
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Invalid meeting link format");
    });

    it("should reject creation without authentication", async () => {
      const response = await request(server)
        .post("/api/interviews")
        .send({
          applicationId: testApplication._id,
          company: "Test Company",
          round: "Technical",
          date: new Date().toISOString().split('T')[0],
          time: "10:00"
        })
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe("GET /api/interviews", () => {
    it("should get user's interviews", async () => {
      const response = await request(server)
        .get("/api/interviews")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.interviews).toBeDefined();
      expect(Array.isArray(response.body.interviews)).toBe(true);
      expect(response.body.interviews.length).toBeGreaterThanOrEqual(1);
    });

    it("should filter interviews by status", async () => {
      await Interview.create({
        userId: testUser._id,
        applicationId: testApplication._id,
        company: "Test Company",
        round: "Final Round",
        date: new Date(Date.now() + 86400000),
        time: "15:00",
        status: "Completed"
      });

      const response = await request(server)
        .get("/api/interviews?status=Scheduled")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.interviews.forEach(interview => {
        expect(interview.status).toBe("Scheduled");
      });
    });

    it("should filter interviews by type", async () => {
      const response = await request(server)
        .get("/api/interviews?type=Video")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.interviews.forEach(interview => {
        expect(interview.type).toBe("Video");
      });
    });

    it("should get upcoming interviews only", async () => {
      // Create a past interview
      await Interview.create({
        userId: testUser._id,
        applicationId: testApplication._id,
        company: "Test Company",
        round: "Past Interview",
        date: new Date(Date.now() - 86400000), // Yesterday
        time: "10:00",
        status: "Completed"
      });

      const response = await request(server)
        .get("/api/interviews?upcoming=true")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.interviews.forEach(interview => {
        expect(new Date(interview.date) >= new Date()).toBe(true);
        expect(["Scheduled", "Rescheduled"]).toContain(interview.status);
      });
    });

    it("should search interviews by company name", async () => {
      await Interview.create({
        userId: testUser._id,
        applicationId: testApplication._id,
        company: "Google",
        round: "Technical",
        date: new Date(Date.now() + 86400000),
        time: "10:00",
        status: "Scheduled"
      });

      const response = await request(server)
        .get("/api/interviews?search=Google")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.interviews.forEach(interview => {
        expect(interview.company.toLowerCase()).toContain("google");
      });
    });

    it("should sort interviews by date", async () => {
      const response = await request(server)
        .get("/api/interviews?sort=date")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it("should paginate interviews", async () => {
      for (let i = 0; i < 15; i++) {
        await Interview.create({
          userId: testUser._id,
          applicationId: testApplication._id,
          company: `Company ${i}`,
          round: `Round ${i}`,
          date: new Date(Date.now() + 86400000 * (i + 1)),
          time: "10:00",
          status: "Scheduled"
        });
      }

      const response = await request(server)
        .get("/api/interviews?page=1&limit=5")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.interviews.length).toBeLessThanOrEqual(5);
      expect(response.body.currentPage).toBe(1);
      expect(response.body.totalPages).toBeGreaterThan(1);
    });

    it("should reject request without authentication", async () => {
      const response = await request(server)
        .get("/api/interviews")
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it("should only return user's own interviews", async () => {
      await Interview.create({
        userId: otherUser._id,
        applicationId: otherApplication._id,
        company: "Other Company",
        round: "Technical",
        date: new Date(Date.now() + 86400000),
        time: "10:00",
        status: "Scheduled"
      });

      const response = await request(server)
        .get("/api/interviews")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.interviews.forEach(interview => {
        expect(interview.company).not.toBe("Other Company");
      });
    });
  });

  describe("GET /api/interviews/:id", () => {
    it("should get a single interview", async () => {
      const response = await request(server)
        .get(`/api/interviews/${testInterview._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.interview).toBeDefined();
      expect(response.body.interview._id).toBe(testInterview._id.toString());
    });

    it("should return 404 for non-existent interview", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(server)
        .get(`/api/interviews/${fakeId}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Interview not found");
    });

    it("should reject access to other user's interview", async () => {
      const otherInterview = await Interview.create({
        userId: otherUser._id,
        applicationId: otherApplication._id,
        company: "Other Company",
        round: "Technical",
        date: new Date(Date.now() + 86400000),
        time: "10:00",
        status: "Scheduled"
      });

      const response = await request(server)
        .get(`/api/interviews/${otherInterview._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe("PUT /api/interviews/:id", () => {
    it("should update an interview successfully", async () => {
      const response = await request(server)
        .put(`/api/interviews/${testInterview._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          round: "Updated Round",
          status: "Completed"
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Interview updated successfully");
      expect(response.body.interview.round).toBe("Updated Round");
      expect(response.body.interview.status).toBe("Completed");
    });

    it("should reject update with empty company", async () => {
      const response = await request(server)
        .put(`/api/interviews/${testInterview._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          company: ""
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Company name cannot be empty");
    });

    it("should reject update with invalid meeting link", async () => {
      const response = await request(server)
        .put(`/api/interviews/${testInterview._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          meetingLink: "invalid-url"
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Invalid meeting link format");
    });

    it("should reject update of other user's interview", async () => {
      const otherInterview = await Interview.create({
        userId: otherUser._id,
        applicationId: otherApplication._id,
        company: "Other Company",
        round: "Technical",
        date: new Date(Date.now() + 86400000),
        time: "10:00",
        status: "Scheduled"
      });

      const response = await request(server)
        .put(`/api/interviews/${otherInterview._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          company: "Hacked Company"
        })
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe("DELETE /api/interviews/:id", () => {
    it("should delete an interview successfully", async () => {
      const response = await request(server)
        .delete(`/api/interviews/${testInterview._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Interview deleted successfully");

      // Verify it's deleted
      const getResponse = await request(server)
        .get(`/api/interviews/${testInterview._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(404);
    });

    it("should reject deletion of other user's interview", async () => {
      const otherInterview = await Interview.create({
        userId: otherUser._id,
        applicationId: otherApplication._id,
        company: "Other Company",
        round: "Technical",
        date: new Date(Date.now() + 86400000),
        time: "10:00",
        status: "Scheduled"
      });

      const response = await request(server)
        .delete(`/api/interviews/${otherInterview._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });
