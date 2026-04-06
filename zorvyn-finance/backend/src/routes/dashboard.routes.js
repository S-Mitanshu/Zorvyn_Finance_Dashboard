const express = require("express");
const router = express.Router();

const {
  getSummary,
  getCategoryBreakdown,
  getTrends,
  getRecentActivity,
  getInsights,
} = require("../controllers/dashboardController");

const { authenticate } = require("../middleware/authenticate");
const { authorize } = require("../middleware/authorize");

// All dashboard routes require authentication
router.use(authenticate);

// GET /api/dashboard/summary  — All roles
router.get("/summary", authorize("dashboard:read"), getSummary);

// GET /api/dashboard/category-breakdown  — All roles
router.get("/category-breakdown", authorize("dashboard:read"), getCategoryBreakdown);

// GET /api/dashboard/recent  — All roles
router.get("/recent", authorize("dashboard:read"), getRecentActivity);

// GET /api/dashboard/trends  — Admin + Analyst only
router.get("/trends", authorize("dashboard:insights"), getTrends);

// GET /api/dashboard/insights  — Admin + Analyst only
router.get("/insights", authorize("dashboard:insights"), getInsights);

module.exports = router;
