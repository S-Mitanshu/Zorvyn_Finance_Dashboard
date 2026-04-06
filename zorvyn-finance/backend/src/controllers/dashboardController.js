const dashboardService = require("../services/dashboardService");
const { sendSuccess } = require("../utils/response");

/**
 * GET /api/dashboard/summary
 * Returns total income, total expenses, net balance, and transaction counts.
 * Access: All authenticated roles
 */
const getSummary = async (req, res, next) => {
  try {
    const summary = await dashboardService.getSummary();
    return sendSuccess(res, {
      message: "Dashboard summary fetched",
      data: summary,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/dashboard/category-breakdown
 * Query: startDate?, endDate?
 * Returns category-wise totals grouped by income and expense.
 * Access: All authenticated roles
 */
const getCategoryBreakdown = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const data = await dashboardService.getCategoryBreakdown({ startDate, endDate });
    return sendSuccess(res, {
      message: "Category breakdown fetched",
      data,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/dashboard/trends
 * Query: period (monthly | weekly), months (default 6)
 * Returns time-series data for charting income vs expense trends.
 * Access: Admin + Analyst only (dashboard:insights permission)
 */
const getTrends = async (req, res, next) => {
  try {
    const { period = "monthly", months = 6 } = req.query;
    const data = await dashboardService.getTrends({ period, months });
    return sendSuccess(res, {
      message: `${period} trends fetched`,
      data,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/dashboard/recent
 * Query: limit (default 10, max 50)
 * Returns the most recent transactions.
 * Access: All authenticated roles
 */
const getRecentActivity = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;
    const data = await dashboardService.getRecentActivity(limit);
    return sendSuccess(res, {
      message: "Recent activity fetched",
      data,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/dashboard/insights
 * Returns savings rate for current month and rolling 6 months.
 * Access: Admin + Analyst only (dashboard:insights permission)
 */
const getInsights = async (req, res, next) => {
  try {
    const data = await dashboardService.getSavingsInsights();
    return sendSuccess(res, {
      message: "Savings insights fetched",
      data,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getSummary, getCategoryBreakdown, getTrends, getRecentActivity, getInsights };
