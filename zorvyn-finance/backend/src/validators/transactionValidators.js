const { body, query, param } = require("express-validator");
const { TRANSACTION_TYPES, CATEGORIES } = require("../config/constants");

const createTransactionSchema = [
  body("amount")
    .notEmpty().withMessage("Amount is required")
    .isFloat({ min: 0.01, max: 999999999.99 }).withMessage("Amount must be between 0.01 and 999,999,999.99"),
  body("type")
    .notEmpty().withMessage("Type is required")
    .isIn(Object.values(TRANSACTION_TYPES))
    .withMessage(`Type must be one of: ${Object.values(TRANSACTION_TYPES).join(", ")}`),
  body("category")
    .notEmpty().withMessage("Category is required")
    .isIn(Object.values(CATEGORIES))
    .withMessage(`Category must be one of: ${Object.values(CATEGORIES).join(", ")}`),
  body("date")
    .notEmpty().withMessage("Date is required")
    .isISO8601().withMessage("Date must be in ISO 8601 format (YYYY-MM-DD)"),
  body("notes")
    .optional()
    .isString()
    .isLength({ max: 500 }).withMessage("Notes cannot exceed 500 characters"),
];

const updateTransactionSchema = [
  param("id").isUUID().withMessage("Invalid transaction ID"),
  body("amount")
    .optional()
    .isFloat({ min: 0.01, max: 999999999.99 }).withMessage("Amount must be between 0.01 and 999,999,999.99"),
  body("type")
    .optional()
    .isIn(Object.values(TRANSACTION_TYPES))
    .withMessage(`Type must be one of: ${Object.values(TRANSACTION_TYPES).join(", ")}`),
  body("category")
    .optional()
    .isIn(Object.values(CATEGORIES))
    .withMessage(`Category must be one of: ${Object.values(CATEGORIES).join(", ")}`),
  body("date")
    .optional()
    .isISO8601().withMessage("Date must be in ISO 8601 format (YYYY-MM-DD)"),
  body("notes")
    .optional()
    .isString()
    .isLength({ max: 500 }).withMessage("Notes cannot exceed 500 characters"),
];

const listTransactionsSchema = [
  query("page")
    .optional()
    .isInt({ min: 1 }).withMessage("Page must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage("Limit must be between 1 and 100"),
  query("type")
    .optional()
    .isIn(Object.values(TRANSACTION_TYPES))
    .withMessage(`Type must be one of: ${Object.values(TRANSACTION_TYPES).join(", ")}`),
  query("category")
    .optional()
    .isIn(Object.values(CATEGORIES))
    .withMessage(`Category must be one of: ${Object.values(CATEGORIES).join(", ")}`),
  query("startDate")
    .optional()
    .isISO8601().withMessage("startDate must be in ISO 8601 format (YYYY-MM-DD)"),
  query("endDate")
    .optional()
    .isISO8601().withMessage("endDate must be in ISO 8601 format (YYYY-MM-DD)"),
  query("search")
    .optional()
    .isString()
    .isLength({ max: 100 }).withMessage("Search query too long"),
];

module.exports = { createTransactionSchema, updateTransactionSchema, listTransactionsSchema };
