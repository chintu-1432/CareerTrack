const request = require("supertest");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const app = require("../server");
const User = require("../models/User");

let server;

describe("Authentication API", () => {
  let testUser;
  let authToken;

  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/careertrack-test");
    server = app.listen(0); // Use random port
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
    server.close();
  });

  beforeEach(async () => {
    // Clean up users collection
    await User.deleteMany({});

    // Create test user
    const hashedPassword = await bcrypt.hash("password123", 10);
    testUser = await User.create({
      name: "Test User",
      email: "test@example.com",
      password: hashedPassword
    });

    // Generate auth token
    authToken = jwt.sign(
      { userId: testUser._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
  });

  describe("POST /api/auth/register", () => {
    it("should register a new user successfully", async () => {
      const response = await request(server)
        .post("/api/auth/register")
        .send({
          name: "New User",
          email: "newuser@example.com",
          password: "password123"
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Registration successful");
      expect(response.body.user).toBeDefined();
      expect(response.body.user.name).toBe("New User");
      expect(response.body.user.email).toBe("newuser@example.com");
      expect(response.body.user.id).toBeDefined();
      // Note: Register endpoint doesn't return token, only login does
    });

    it("should reject registration with missing fields", async () => {
      const response = await request(server)
        .post("/api/auth/register")
        .send({
          name: "Test User"
          // missing email and password
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("All fields are required");
    });

    it("should reject registration with invalid email", async () => {
      const response = await request(server)
        .post("/api/auth/register")
        .send({
          name: "Test User",
          email: "invalid-email",
          password: "password123"
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Please enter a valid email");
    });

    it("should reject registration with short password", async () => {
      const response = await request(server)
        .post("/api/auth/register")
        .send({
          name: "Test User",
          email: "test@example.com",
          password: "123"
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Password must contain at least 6 characters");
    });

    it("should reject registration with duplicate email", async () => {
      // First registration
      await request(server)
        .post("/api/auth/register")
        .send({
          name: "Test User",
          email: "duplicate@example.com",
          password: "password123"
        });

      // Second registration with same email
      const response = await request(server)
        .post("/api/auth/register")
        .send({
          name: "Another User",
          email: "duplicate@example.com",
          password: "password123"
        })
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Email already registered");
    });
  });

  describe("POST /api/auth/login", () => {
    it("should login successfully with valid credentials", async () => {
      const response = await request(server)
        .post("/api/auth/login")
        .send({
          email: "test@example.com",
          password: "password123"
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Login successful");
      expect(response.body.token).toBeDefined();
      expect(response.body.user).toBeDefined();
      expect(response.body.user.email).toBe("test@example.com");
    });

    it("should reject login with missing credentials", async () => {
      const response = await request(server)
        .post("/api/auth/login")
        .send({
          email: "test@example.com"
          // missing password
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Email and password are required");
    });

    it("should reject login with invalid email", async () => {
      const response = await request(server)
        .post("/api/auth/login")
        .send({
          email: "nonexistent@example.com",
          password: "password123"
        })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Invalid email or password");
    });

    it("should reject login with incorrect password", async () => {
      const response = await request(server)
        .post("/api/auth/login")
        .send({
          email: "test@example.com",
          password: "wrongpassword"
        })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Invalid email or password");
    });
  });

  describe("GET /api/auth/profile", () => {
    it("should get user profile with valid token", async () => {
      const response = await request(server)
        .get("/api/auth/profile")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.user).toBeDefined();
      expect(response.body.user.email).toBe("test@example.com");
      expect(response.body.user.name).toBe("Test User");
      expect(response.body.user.id).toBeDefined();
      expect(response.body.user.password).toBeUndefined(); // Password should not be returned
    });

    it("should reject request without token", async () => {
      const response = await request(server)
        .get("/api/auth/profile")
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Access denied. Please login.");
    });

    it("should reject request with invalid token", async () => {
      const response = await request(server)
        .get("/api/auth/profile")
        .set("Authorization", "Bearer invalid-token")
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Invalid or expired token");
    });
  });

  describe("PUT /api/auth/profile", () => {
    it("should update user profile successfully", async () => {
      const response = await request(server)
        .put("/api/auth/profile")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          name: "Updated Name",
          email: "updated@example.com"
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Profile updated successfully");
      expect(response.body.user.name).toBe("Updated Name");
      expect(response.body.user.email).toBe("updated@example.com");
    });

    it("should reject profile update with missing fields", async () => {
      const response = await request(server)
        .put("/api/auth/profile")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          name: "Updated Name"
          // missing email
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Name and email are required");
    });

    it("should reject profile update with invalid email", async () => {
      const response = await request(server)
        .put("/api/auth/profile")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          name: "Updated Name",
          email: "invalid-email"
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Please enter a valid email");
    });

    it("should reject profile update with duplicate email", async () => {
      // Create another user
      await User.create({
        name: "Another User",
        email: "another@example.com",
        password: await bcrypt.hash("password123", 10)
      });

      // Try to update test user's email to the other user's email
      const response = await request(server)
        .put("/api/auth/profile")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          name: "Updated Name",
          email: "another@example.com"
        })
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Email already in use");
    });
  });

  describe("PUT /api/auth/password", () => {
    it("should change password successfully", async () => {
      const response = await request(server)
        .put("/api/auth/password")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          currentPassword: "password123",
          newPassword: "newpassword123"
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Password changed successfully");

      // Verify new password works
      const loginResponse = await request(server)
        .post("/api/auth/login")
        .send({
          email: "test@example.com",
          password: "newpassword123"
        })
        .expect(200);

      expect(loginResponse.body.success).toBe(true);
    });

    it("should reject password change with missing fields", async () => {
      const response = await request(server)
        .put("/api/auth/password")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          currentPassword: "password123"
          // missing newPassword
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Current password and new password are required");
    });

    it("should reject password change with short new password", async () => {
      const response = await request(server)
        .put("/api/auth/password")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          currentPassword: "password123",
          newPassword: "123"
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("New password must be at least 8 characters");
    });

    it("should reject password change with incorrect current password", async () => {
      const response = await request(server)
        .put("/api/auth/password")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          currentPassword: "wrongpassword",
          newPassword: "newpassword123"
        })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Current password is incorrect");
    });
  });
});