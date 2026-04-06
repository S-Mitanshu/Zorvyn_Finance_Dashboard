require("./setup");
const request = require("supertest");
const { app } = require("../src/app");
const { User, Transaction } = require("../src/models");
const { ROLES, TRANSACTION_TYPES, CATEGORIES } = require("../src/config/constants");

// ── Test Helpers ──────────────────────────────────────────────────────────────
const createUserAndToken = async (role = ROLES.ADMIN) => {
  const email = `${role}_${Date.now()}@test.com`;
  await User.create({ name: `${role} user`, email, password: "password1", role });
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email, password: "password1" });
  return { token: res.body.data.token, user: res.body.data.user };
};

const sampleTransaction = {
  amount: 50000,
  type: TRANSACTION_TYPES.INCOME,
  category: CATEGORIES.SALARY,
  date: "2024-06-15",
  notes: "June salary",
};

describe("Transaction Routes", () => {
  let adminToken, viewerToken, analystToken;

  beforeEach(async () => {
    ({ token: adminToken } = await createUserAndToken(ROLES.ADMIN));
    ({ token: viewerToken } = await createUserAndToken(ROLES.VIEWER));
    ({ token: analystToken } = await createUserAndToken(ROLES.ANALYST));
  });

  // ── POST /api/transactions ─────────────────────────────────────────────────
  describe("POST /api/transactions", () => {
    it("admin can create a transaction", async () => {
      const res = await request(app)
        .post("/api/transactions")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(sampleTransaction);

      expect(res.status).toBe(201);
      expect(res.body.data.amount).toBe("50000.00");
      expect(res.body.data.type).toBe(TRANSACTION_TYPES.INCOME);
    });

    it("viewer cannot create a transaction (403)", async () => {
      const res = await request(app)
        .post("/api/transactions")
        .set("Authorization", `Bearer ${viewerToken}`)
        .send(sampleTransaction);

      expect(res.status).toBe(403);
    });

    it("analyst cannot create a transaction (403)", async () => {
      const res = await request(app)
        .post("/api/transactions")
        .set("Authorization", `Bearer ${analystToken}`)
        .send(sampleTransaction);

      expect(res.status).toBe(403);
    });

    it("rejects invalid amount with 422", async () => {
      const res = await request(app)
        .post("/api/transactions")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ ...sampleTransaction, amount: -100 });

      expect(res.status).toBe(422);
    });

    it("rejects missing required fields with 422", async () => {
      const res = await request(app)
        .post("/api/transactions")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ amount: 100 });

      expect(res.status).toBe(422);
      expect(res.body.errors.length).toBeGreaterThan(0);
    });
  });

  // ── GET /api/transactions ──────────────────────────────────────────────────
  describe("GET /api/transactions", () => {
    beforeEach(async () => {
      await request(app)
        .post("/api/transactions")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(sampleTransaction);
      await request(app)
        .post("/api/transactions")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          amount: 8000,
          type: TRANSACTION_TYPES.EXPENSE,
          category: CATEGORIES.FOOD,
          date: "2024-06-10",
        });
    });

    it("viewer can list transactions", async () => {
      const res = await request(app)
        .get("/api/transactions")
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(2);
      expect(res.body.meta.total).toBe(2);
    });

    it("filters by type correctly", async () => {
      const res = await request(app)
        .get(`/api/transactions?type=${TRANSACTION_TYPES.EXPENSE}`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.every((t) => t.type === TRANSACTION_TYPES.EXPENSE)).toBe(true);
    });

    it("paginates results correctly", async () => {
      const res = await request(app)
        .get("/api/transactions?page=1&limit=1")
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(1);
      expect(res.body.meta.totalPages).toBe(2);
    });
  });

  // ── DELETE /api/transactions/:id ───────────────────────────────────────────
  describe("DELETE /api/transactions/:id", () => {
    it("admin can soft-delete a transaction", async () => {
      const createRes = await request(app)
        .post("/api/transactions")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(sampleTransaction);

      const id = createRes.body.data.id;

      const delRes = await request(app)
        .delete(`/api/transactions/${id}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(delRes.status).toBe(200);

      // Should no longer appear in list (soft-deleted)
      const listRes = await request(app)
        .get("/api/transactions")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(listRes.body.data.find((t) => t.id === id)).toBeUndefined();
    });

    it("viewer cannot delete a transaction (403)", async () => {
      const createRes = await request(app)
        .post("/api/transactions")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(sampleTransaction);

      const id = createRes.body.data.id;

      const res = await request(app)
        .delete(`/api/transactions/${id}`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
    });
  });
});
