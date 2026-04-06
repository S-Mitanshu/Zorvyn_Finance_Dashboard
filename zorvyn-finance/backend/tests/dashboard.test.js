require("./setup");
const request = require("supertest");
const { app } = require("../src/app");
const { User } = require("../src/models");
const { ROLES, TRANSACTION_TYPES, CATEGORIES } = require("../src/config/constants");

const createUserAndToken = async (role) => {
  const email = `${role}_dash_${Date.now()}@test.com`;
  await User.create({ name: `${role} dash`, email, password: "password1", role });
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email, password: "password1" });
  return res.body.data.token;
};

const seedTransactions = async (token) => {
  await request(app).post("/api/transactions").set("Authorization", `Bearer ${token}`).send({
    amount: 100000,
    type: TRANSACTION_TYPES.INCOME,
    category: CATEGORIES.SALARY,
    date: "2024-06-15",
  });
  await request(app).post("/api/transactions").set("Authorization", `Bearer ${token}`).send({
    amount: 20000,
    type: TRANSACTION_TYPES.EXPENSE,
    category: CATEGORIES.HOUSING,
    date: "2024-06-01",
  });
  await request(app).post("/api/transactions").set("Authorization", `Bearer ${token}`).send({
    amount: 5000,
    type: TRANSACTION_TYPES.EXPENSE,
    category: CATEGORIES.FOOD,
    date: "2024-06-10",
  });
};

describe("Dashboard Routes", () => {
  let adminToken, viewerToken, analystToken;

  beforeEach(async () => {
    adminToken = await createUserAndToken(ROLES.ADMIN);
    viewerToken = await createUserAndToken(ROLES.VIEWER);
    analystToken = await createUserAndToken(ROLES.ANALYST);
    await seedTransactions(adminToken);
  });

  // ── GET /api/dashboard/summary ─────────────────────────────────────────────
  describe("GET /api/dashboard/summary", () => {
    it("returns correct totals for all roles", async () => {
      const res = await request(app)
        .get("/api/dashboard/summary")
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.totalIncome).toBe(100000);
      expect(res.body.data.totalExpenses).toBe(25000);
      expect(res.body.data.netBalance).toBe(75000);
    });
  });

  // ── GET /api/dashboard/category-breakdown ─────────────────────────────────
  describe("GET /api/dashboard/category-breakdown", () => {
    it("returns grouped category data", async () => {
      const res = await request(app)
        .get("/api/dashboard/category-breakdown")
        .set("Authorization", `Bearer ${analystToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty("income");
      expect(res.body.data).toHaveProperty("expense");
      expect(res.body.data.expense.length).toBe(2); // housing + food
    });
  });

  // ── GET /api/dashboard/recent ─────────────────────────────────────────────
  describe("GET /api/dashboard/recent", () => {
    it("returns recent transactions", async () => {
      const res = await request(app)
        .get("/api/dashboard/recent?limit=2")
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(2);
    });
  });

  // ── GET /api/dashboard/trends ─────────────────────────────────────────────
  describe("GET /api/dashboard/trends", () => {
    it("analyst can access trends", async () => {
      const res = await request(app)
        .get("/api/dashboard/trends?period=monthly")
        .set("Authorization", `Bearer ${analystToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it("viewer cannot access trends (403)", async () => {
      const res = await request(app)
        .get("/api/dashboard/trends")
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
    });
  });

  // ── GET /api/dashboard/insights ───────────────────────────────────────────
  describe("GET /api/dashboard/insights", () => {
    it("admin can access insights", async () => {
      const res = await request(app)
        .get("/api/dashboard/insights")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty("currentMonth");
      expect(res.body.data).toHaveProperty("rollingsixMonths");
    });

    it("viewer cannot access insights (403)", async () => {
      const res = await request(app)
        .get("/api/dashboard/insights")
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
    });
  });
});
