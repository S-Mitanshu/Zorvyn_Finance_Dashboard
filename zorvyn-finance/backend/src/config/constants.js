// ─── User Roles ──────────────────────────────────────────────────────────────
const ROLES = {
  ADMIN: "admin",
  ANALYST: "analyst",
  VIEWER: "viewer",
};

// ─── Role-Based Permissions ───────────────────────────────────────────────────
// Each role has clearly scoped permissions
const PERMISSIONS = {
  [ROLES.ADMIN]: [
    "user:create",
    "user:read",
    "user:update",
    "user:delete",
    "user:manage_roles",
    "transaction:create",
    "transaction:read",
    "transaction:update",
    "transaction:delete",
    "dashboard:read",
    "dashboard:insights",
  ],
  [ROLES.ANALYST]: [
    "transaction:read",
    "dashboard:read",
    "dashboard:insights",
  ],
  [ROLES.VIEWER]: [
    "transaction:read",
    "dashboard:read",
  ],
};

// ─── Transaction Types ────────────────────────────────────────────────────────
const TRANSACTION_TYPES = {
  INCOME: "income",
  EXPENSE: "expense",
};

// ─── Transaction Categories ───────────────────────────────────────────────────
const CATEGORIES = {
  // Income categories
  SALARY: "salary",
  FREELANCE: "freelance",
  INVESTMENT: "investment",
  RENTAL: "rental",
  BONUS: "bonus",
  OTHER_INCOME: "other_income",

  // Expense categories
  HOUSING: "housing",
  FOOD: "food",
  TRANSPORT: "transport",
  HEALTHCARE: "healthcare",
  EDUCATION: "education",
  ENTERTAINMENT: "entertainment",
  UTILITIES: "utilities",
  SHOPPING: "shopping",
  INSURANCE: "insurance",
  OTHER_EXPENSE: "other_expense",
};

// ─── User Status ──────────────────────────────────────────────────────────────
const USER_STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
};

// ─── HTTP Status Codes (commonly used) ───────────────────────────────────────
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE: 422,
  INTERNAL_ERROR: 500,
};

module.exports = {
  ROLES,
  PERMISSIONS,
  TRANSACTION_TYPES,
  CATEGORIES,
  USER_STATUS,
  HTTP_STATUS,
};
