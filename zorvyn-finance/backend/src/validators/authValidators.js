const { body, param } = require("express-validator");
const { ROLES, USER_STATUS } = require("../config/constants");

const loginSchema = [
  body("email")
    .trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Must be a valid email"),
  body("password")
    .notEmpty().withMessage("Password is required"),
];

const registerSchema = [
  body("name")
    .trim()
    .notEmpty().withMessage("Name is required")
    .isLength({ min: 2, max: 100 }).withMessage("Name must be 2–100 characters"),
  body("email")
    .trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Must be a valid email")
    .normalizeEmail(),
  body("password")
    .notEmpty().withMessage("Password is required")
    .isLength({ min: 8 }).withMessage("Password must be at least 8 characters")
    .matches(/\d/).withMessage("Password must contain at least one number"),
  body("role")
    .optional()
    .isIn(Object.values(ROLES)).withMessage(`Role must be one of: ${Object.values(ROLES).join(", ")}`),
];

const updateUserSchema = [
  param("id").isUUID().withMessage("Invalid user ID"),
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage("Name must be 2–100 characters"),
  body("role")
    .optional()
    .isIn(Object.values(ROLES)).withMessage(`Role must be one of: ${Object.values(ROLES).join(", ")}`),
  body("status")
    .optional()
    .isIn(Object.values(USER_STATUS)).withMessage(`Status must be one of: ${Object.values(USER_STATUS).join(", ")}`),
];

module.exports = { loginSchema, registerSchema, updateUserSchema };
