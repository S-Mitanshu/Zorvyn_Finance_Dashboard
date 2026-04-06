const express = require("express");
const router = express.Router();

const { login, register, getMe } = require("../controllers/authController");
const { authenticate } = require("../middleware/authenticate");
const { validate } = require("../middleware/validate");
const { loginSchema, registerSchema } = require("../validators/authValidators");

// POST /api/auth/login
router.post("/login", loginSchema, validate, login);

// POST /api/auth/register
router.post("/register", registerSchema, validate, register);

// GET /api/auth/me  (protected)
router.get("/me", authenticate, getMe);

module.exports = router;
