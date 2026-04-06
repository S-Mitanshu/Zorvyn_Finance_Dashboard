const express = require("express");
const router = express.Router();

const {
  listTransactions,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} = require("../controllers/transactionController");

const { authenticate } = require("../middleware/authenticate");
const { authorize } = require("../middleware/authorize");
const { validate } = require("../middleware/validate");
const {
  createTransactionSchema,
  updateTransactionSchema,
  listTransactionsSchema,
} = require("../validators/transactionValidators");

// All transaction routes require authentication
router.use(authenticate);

// GET /api/transactions  — All roles (viewer, analyst, admin)
router.get("/", authorize("transaction:read"), listTransactionsSchema, validate, listTransactions);

// GET /api/transactions/:id  — All roles
router.get("/:id", authorize("transaction:read"), getTransaction);

// POST /api/transactions  — Admin only
router.post("/", authorize("transaction:create"), createTransactionSchema, validate, createTransaction);

// PATCH /api/transactions/:id  — Admin only
router.patch("/:id", authorize("transaction:update"), updateTransactionSchema, validate, updateTransaction);

// DELETE /api/transactions/:id  — Admin only (soft delete)
router.delete("/:id", authorize("transaction:delete"), deleteTransaction);

module.exports = router;
