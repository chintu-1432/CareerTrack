const request = require("supertest");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const app = require("../server");
const User = require("../models/User");
const Application = require("../models/Application");
const Interview = require("../models/Interview");
const PreparationTask = require("../models/PreparationTask");

let server;
let testUser;
let otherUser;
let authToken;
let otherAuthToken;
let testApplication;
let otherApplication;
let testInterview;
let testTask;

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
    await PreparationTask.deleteMany({});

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
      date: new Date(Date.now() + 86400000),
      time: "10:00",
      status: "Scheduled"
    });

    // Create test task
    testTask = await PreparationTask.create({
      userId: testUser._id,
      applicationId: testApplication._id,
      title: "Test Task",
      description: "Test task description",
      priority: "High",
      dueDate: new Date(Date.now() + 86400000),
      category: "Technical"
    });
  });

  describe("POST /api/preparation-tasks", () => {
    it("should create a new preparation task successfully", async () => {
      const response = await request(server)
        .post("/api/preparation-tasks")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          applicationId: testApplication._id,
          title: "New Task",
          description: "New task description",
          priority: "Medium",
          dueDate: new Date(Date.now() + 172800000).toISOString().split('T')[0],
          category: "Research"
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Preparation task created successfully");
      expect(response.body.task).toBeDefined();
      expect(response.body.task.title).toBe("New Task");
      expect(response.body.task.userId).toBe(testUser._id.toString());
    });

    it("should create task without application or interview", async () => {
      const response = await request(server)
        .post("/api/preparation-tasks")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          title: "General Task",
          description: "General task description",
          priority: "Low",
          category: "Other"
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.task.applicationId).toBeNull();
      expect(response.body.task.interviewId).toBeNull();
    });

    it("should reject creation without title", async () => {
      const response = await request(server)
        .post("/api/preparation-tasks")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          description: "Task without title"
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Task title is required");
    });

    it("should reject creation with invalid application ID", async () => {
      const response = await request(server)
        .post("/api/preparation-tasks")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          applicationId: "invalid-id",
          title: "Test Task"
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Invalid application ID");
    });

    it("should reject creation with other user's application", async () => {
      const response = await request(server)
        .post("/api/preparation-tasks")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          applicationId: otherApplication._id,
          title: "Test Task"
        })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Application not found");
    });

    it("should reject creation without authentication", async () => {
      const response = await request(server)
        .post("/api/preparation-tasks")
        .send({
          title: "Test Task"
        })
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe("GET /api/preparation-tasks", () => {
    it("should get user's tasks", async () => {
      const response = await request(server)
        .get("/api/preparation-tasks")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.tasks).toBeDefined();
      expect(Array.isArray(response.body.tasks)).toBe(true);
      expect(response.body.tasks.length).toBeGreaterThanOrEqual(1);
    });

    it("should filter tasks by status", async () => {
      await PreparationTask.create({
        userId: testUser._id,
        title: "Completed Task",
        completed: true
      });

      const response = await request(server)
        .get("/api/preparation-tasks?status=completed")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.tasks.forEach(task => {
        expect(task.completed).toBe(true);
      });
    });

    it("should filter tasks by priority", async () => {
      const response = await request(server)
        .get("/api/preparation-tasks?priority=High")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.tasks.forEach(task => {
        expect(task.priority).toBe("High");
      });
    });

    it("should filter tasks by category", async () => {
      const response = await request(server)
        .get("/api/preparation-tasks?category=Technical")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.tasks.forEach(task => {
        expect(task.category).toBe("Technical");
      });
    });

    it("should get overdue tasks", async () => {
      await PreparationTask.create({
        userId: testUser._id,
        title: "Overdue Task",
        dueDate: new Date(Date.now() - 86400000), // Yesterday
        completed: false
      });

      const response = await request(server)
        .get("/api/preparation-tasks?overdue=true")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.tasks.forEach(task => {
        expect(task.completed).toBe(false);
        expect(new Date(task.dueDate) < new Date()).toBe(true);
      });
    });

    it("should get upcoming tasks", async () => {
      const response = await request(server)
        .get("/api/preparation-tasks?upcoming=true")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.tasks.forEach(task => {
        expect(task.completed).toBe(false);
        expect(new Date(task.dueDate) >= new Date()).toBe(true);
      });
    });

    it("should search tasks by title", async () => {
      await PreparationTask.create({
        userId: testUser._id,
        title: "Google Interview Prep",
        description: "Prepare for Google interview"
      });

      const response = await request(server)
        .get("/api/preparation-tasks?search=Google")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.tasks.forEach(task => {
        expect(task.title.toLowerCase()).toContain("google");
      });
    });

    it("should sort tasks by due date", async () => {
      const response = await request(server)
        .get("/api/preparation-tasks?sort=dueDate")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it("should sort tasks by priority", async () => {
      const response = await request(server)
        .get("/api/preparation-tasks?sort=priority")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it("should paginate tasks", async () => {
      for (let i = 0; i < 15; i++) {
        await PreparationTask.create({
          userId: testUser._id,
          title: `Task ${i}`,
          priority: "Medium"
        });
      }

      const response = await request(server)
        .get("/api/preparation-tasks?page=1&limit=5")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.tasks.length).toBeLessThanOrEqual(5);
      expect(response.body.currentPage).toBe(1);
      expect(response.body.totalPages).toBeGreaterThan(1);
    });

    it("should reject request without authentication", async () => {
      const response = await request(server)
        .get("/api/preparation-tasks")
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it("should only return user's own tasks", async () => {
      await PreparationTask.create({
        userId: otherUser._id,
        title: "Other User Task",
        priority: "High"
      });

      const response = await request(server)
        .get("/api/preparation-tasks")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.tasks.forEach(task => {
        expect(task.title).not.toBe("Other User Task");
      });
    });
  });

  describe("GET /api/preparation-tasks/:id", () => {
    it("should get a single task", async () => {
      const response = await request(server)
        .get(`/api/preparation-tasks/${testTask._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.task).toBeDefined();
      expect(response.body.task._id).toBe(testTask._id.toString());
    });

    it("should return 404 for non-existent task", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(server)
        .get(`/api/preparation-tasks/${fakeId}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Preparation task not found");
    });

    it("should reject access to other user's task", async () => {
      const otherTask = await PreparationTask.create({
        userId: otherUser._id,
        title: "Other User Task",
        priority: "High"
      });

      const response = await request(server)
        .get(`/api/preparation-tasks/${otherTask._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe("PUT /api/preparation-tasks/:id", () => {
    it("should update a task successfully", async () => {
      const response = await request(server)
        .put(`/api/preparation-tasks/${testTask._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          title: "Updated Task",
          priority: "Critical",
          completed: true
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Preparation task updated successfully");
      expect(response.body.task.title).toBe("Updated Task");
      expect(response.body.task.priority).toBe("Critical");
      expect(response.body.task.completed).toBe(true);
      expect(response.body.task.completedAt).toBeDefined();
    });

    it("should reject update with empty title", async () => {
      const response = await request(server)
        .put(`/api/preparation-tasks/${testTask._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          title: ""
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Task title cannot be empty");
    });

    it("should unset completedAt when marking incomplete", async () => {
      // First mark as completed
      await request(server)
        .put(`/api/preparation-tasks/${testTask._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({ completed: true })
        .expect(200);

      // Then mark as incomplete
      const response = await request(server)
        .put(`/api/preparation-tasks/${testTask._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({ completed: false })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.task.completed).toBe(false);
      expect(response.body.task.completedAt).toBeNull();
    });

    it("should reject update of other user's task", async () => {
      const otherTask = await PreparationTask.create({
        userId: otherUser._id,
        title: "Other User Task",
        priority: "High"
      });

      const response = await request(server)
        .put(`/api/preparation-tasks/${otherTask._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          title: "Hacked Task"
        })
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe("DELETE /api/preparation-tasks/:id", () => {
    it("should delete a task successfully", async () => {
      const response = await request(server)
        .delete(`/api/preparation-tasks/${testTask._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Preparation task deleted successfully");

      // Verify it's deleted
      const getResponse = await request(server)
        .get(`/api/preparation-tasks/${testTask._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(404);
    });

    it("should reject deletion of other user's task", async () => {
      const otherTask = await PreparationTask.create({
        userId: otherUser._id,
        title: "Other User Task",
        priority: "High"
      });

      const response = await request(server)
        .delete(`/api/preparation-tasks/${otherTask._id}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });
