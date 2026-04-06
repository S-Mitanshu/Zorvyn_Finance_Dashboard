const express = require("express");
const router = express.Router();

const {
  listUsers,
  getUser,
  createUser,
  updateUser,
  deactivateUser,
} = require("../controllers/userController");

const { authenticate } = require("../middleware/authenticate");
const { authorize } = require("../middleware/authorize");
const { validate } = require("../middleware/validate");
const { registerSchema, updateUserSchema } = require("../validators/authValidators");

// All user routes require authentication
router.use(authenticate);

// GET /api/users  — Admin only
router.get("/", authorize("user:read"), listUsers);

// GET /api/users/:id  — Admin only
router.get("/:id", authorize("user:read"), getUser);

// POST /api/users  — Admin only
router.post("/", authorize("user:create"), registerSchema, validate, createUser);

// PATCH /api/users/:id  — Admin only
router.patch("/:id", authorize("user:update"), updateUserSchema, validate, updateUser);

// DELETE /api/users/:id  — Admin only (soft-deactivates)
router.delete("/:id", authorize("user:delete"), deactivateUser);

module.exports = router;
