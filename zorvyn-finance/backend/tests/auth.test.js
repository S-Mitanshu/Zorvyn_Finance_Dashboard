require("./setup");
const request = require("supertest");
const { app } = require("../src/app");
const { User } = require("../src/models");
const { ROLES } = require("../src/config/constants");

describe("Auth Routes", () => {
  // ── POST /api/auth/register ────────────────────────────────────────────────
  describe("POST /api/auth/register", () => {
    it("registers a new user and returns 201", async () => {
      const res = await request(app).post("/api/auth/register").send({
        name: "Test User",
        email: "test@example.com",
        password: "password1",
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user).toHaveProperty("id");
      expect(res.body.data.user.email).toBe("test@example.com");
      expect(res.body.data.user).not.toHaveProperty("password");
    });

    it("rejects duplicate email with 409", async () => {
      await User.create({
        name: "Existing",
        email: "dupe@example.com",
        password: "password1",
        role: ROLES.VIEWER,
      });

      const res = await request(app).post("/api/auth/register").send({
        name: "Another",
        email: "dupe@example.com",
        password: "password1",
      });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it("rejects missing email with 422", async () => {
      const res = await request(app).post("/api/auth/register").send({
        name: "No Email",
        password: "password1",
      });

      expect(res.status).toBe(422);
      expect(res.body.errors).toEqual(
        expect.arrayContaining([expect.objectContaining({ field: "email" })])
      );
    });

    it("rejects weak password with 422", async () => {
      const res = await request(app).post("/api/auth/register").send({
        name: "Weak",
        email: "weak@example.com",
        password: "abc",
      });

      expect(res.status).toBe(422);
    });
  });

  // ── POST /api/auth/login ───────────────────────────────────────────────────
  describe("POST /api/auth/login", () => {
    beforeEach(async () => {
      await User.create({
        name: "Login User",
        email: "login@example.com",
        password: "password1",
        role: ROLES.ADMIN,
      });
    });

    it("returns token on valid credentials", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "login@example.com",
        password: "password1",
      });

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty("token");
      expect(res.body.data.user.email).toBe("login@example.com");
    });

    it("rejects wrong password with 401", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "login@example.com",
        password: "wrongpassword",
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it("rejects unknown email with 401", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "ghost@example.com",
        password: "password1",
      });

      expect(res.status).toBe(401);
    });
  });

  // ── GET /api/auth/me ───────────────────────────────────────────────────────
  describe("GET /api/auth/me", () => {
    it("returns user profile with valid token", async () => {
      await User.create({
        name: "Me User",
        email: "me@example.com",
        password: "password1",
        role: ROLES.VIEWER,
      });

      const loginRes = await request(app)
        .post("/api/auth/login")
        .send({ email: "me@example.com", password: "password1" });

      const token = loginRes.body.data.token;

      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.user.email).toBe("me@example.com");
    });

    it("rejects request without token with 401", async () => {
      const res = await request(app).get("/api/auth/me");
      expect(res.status).toBe(401);
    });
  });
});
