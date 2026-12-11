const request = require("supertest");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const app = require("../server");
const User = require("../models/User");
const Application = require("../models/Application");

let server;
let testUser;
let otherUser;
let authToken;
let otherAuthToken;
let testApplication;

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

    // Create test application
    testApplication = await Application.create({
      userId: testUser._id,
      company: "Test Company",
      role: "Software Engineer",
      location: "Remote",
      jobType: "Full-time",
      salary: "$100,000 - $150,000",
      jobDescription: "Test job description",
      jobUrl: "https://example.com/job",
      status: "Applied",
      appliedDate: new Date(),
      notes: "Test notes"
    });
  });

  describe("POST /api/applications", () => {
    it("should create a new application successfully", async () => {
      const response = await request(server)
        .post("/api/applications")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          company: "New Company",
          role: "Senior Developer",
          location: "San Francisco",
          jobType: "Full-time",
          salary: "$150,000 - $200,000",
          jobDescription: "New job description",
          jobUrl: "https://newcompany.com/job",
          status: "Applied",
          appliedDate: new Date().toISOString().split('T')[0],
          notes: "New application notes"
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Application added successfully");
      expect(response.body.application).toBeDefined();
      expect(response.body.application.company).toBe("New Company");
      expect(response.body.application.userId).toBe(testUser._id.toString());
    });

    it("should reject creation without required fields", async () => {
      const response = await request(server)
        .post("/api/applications")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          company: "Test Company"
          // missing role
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Company and role are required");
    });

    it("should reject creation with invalid job URL", async () => {
      const response = await request(server)
        .post("/api/applications")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          company: "Test Company",
          role: "Developer",
          jobUrl: "invalid-url"
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Invalid job URL format");
    });

    it("should reject creation without authentication", async () => {
      const response = await request(server)
        .post("/api/applications")
        .send({
          company: "Test Company",
          role: "Developer"
        })
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe("GET /api/applications", () => {
    it("should get user's applications", async () => {
      const response = await request(server)
        .get("/api/applications")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.applications).toBeDefined();
      expect(Array.isArray(response.body.applications)).toBe(true);
      expect(response.body.applications.length).toBeGreaterThanOrEqual(1);
      expect(response.body.totalCount).toBeDefined();
    });

    it("should filter applications by status", async () => {
      // Create another application with different status
      await Application.create({
        userId: testUser._id,
        company: "Another Company",
        role: "Designer",
        status: "Interview"
      });

      const response = await request(server)
        .get("/api/applications?status=Applied")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.applications.forEach(app => {
        expect(app.status).toBe("Applied");
      });
    });

    it("should search applications by company name", async () => {
      await Application.create({
        userId: testUser._id,
        company: "Google",
        role: "Engineer",
        status: "Applied"
      });

      const response = await request(server)
        .get("/api/applications?search=Google")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.applications.forEach(app => {
        expect(app.company.toLowerCase()).toContain("google");
      });
    });

    it("should sort applications", async () => {
      const response = await request(server)
        .get("/api/applications?sort=company")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      // Results should be sorted by company name
    });

    it("should paginate applications", async () => {
      // Create multiple applications
      for (let i = 0; i < 15; i++) {
        await Application.create({
          userId: testUser._id,
          company: `Company ${i}`,
          role: `Role ${i}`,
          status: "Applied"
        });
      }

      const response = await request(server)
        .get("/api/applications?page=1&limit=5")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.applications.length).toBeLessThanOrEqual(5);
      expect(response.body.currentPage).toBe(1);
      expect(response.body.totalPages).toBeGreaterThan(1);
    });

    it("should reject request without authentication", async () => {
      const response = await request(server)
        .get("/api/applications")
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it("should only return user's own applications", async () => {
      // Create application for other user
      await Application.create({
        userId: otherUser._id,
        company: "Other Company",
        role: "Manager",
        status: "Applied"
      });

      const response = await request(server)
        .get("/api/applications")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      // Should not include other user's application
      response.body.applications.forEach(app => {
        expect(app.company).not.toBe("Other Company");
      });
    });
  });

  describe("GET /api/applications/:id", () => {
    it("should get a single application", async () => {
      const response = await request(server)
        .get(`/api/applications/${testApplication._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.application).toBeDefined();
      expect(response.body.application._id).toBe(testApplication._id.toString());
    });

    it("should return 404 for non-existent application", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(server)
        .get(`/api/applications/${fakeId}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Application not found");
    });

    it("should reject access to other user's application", async () => {
      const otherApp = await Application.create({
        userId: otherUser._id,
        company: "Other Company",
        role: "Manager",
        status: "Applied"
      });

      const response = await request(server)
        .get(`/api/applications/${otherApp._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe("PUT /api/applications/:id", () => {
    it("should update an application successfully", async () => {
      const response = await request(server)
        .put(`/api/applications/${testApplication._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          company: "Updated Company",
          status: "Interview"
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Application updated successfully");
      expect(response.body.application.company).toBe("Updated Company");
      expect(response.body.application.status).toBe("Interview");
    });

    it("should reject update with empty company", async () => {
      const response = await request(server)
        .put(`/api/applications/${testApplication._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          company: ""
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Company name cannot be empty");
    });

    it("should reject update with invalid job URL", async () => {
      const response = await request(server)
        .put(`/api/applications/${testApplication._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          jobUrl: "invalid-url"
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Invalid job URL format");
    });

    it("should reject update of other user's application", async () => {
      const otherApp = await Application.create({
        userId: otherUser._id,
        company: "Other Company",
        role: "Manager",
        status: "Applied"
      });

      const response = await request(server)
        .put(`/api/applications/${otherApp._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          company: "Hacked Company"
        })
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe("DELETE /api/applications/:id", () => {
    it("should delete an application successfully", async () => {
      const response = await request(server)
        .delete(`/api/applications/${testApplication._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Application deleted successfully");

      // Verify it's deleted
      const getResponse = await request(server)
        .get(`/api/applications/${testApplication._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(404);
    });

    it("should reject deletion of other user's application", async () => {
      const otherApp = await Application.create({
        userId: otherUser._id,
        company: "Other Company",
        role: "Manager",
        status: "Applied"
      });

      const response = await request(server)
        .delete(`/api/applications/${otherApp._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });
