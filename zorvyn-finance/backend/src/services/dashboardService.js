const { Op, fn, col, literal } = require("sequelize");
const { Transaction } = require("../models");
const { TRANSACTION_TYPES } = require("../config/constants");

/**
 * Overall financial summary:
 * total income, total expenses, net balance, and transaction count.
 */
const getSummary = async () => {
  const rows = await Transaction.findAll({
    attributes: [
      "type",
      [fn("SUM", col("amount")), "total"],
      [fn("COUNT", col("id")), "count"],
    ],
    group: ["type"],
    raw: true,
  });

  const incomeRow = rows.find((r) => r.type === TRANSACTION_TYPES.INCOME);
  const expenseRow = rows.find((r) => r.type === TRANSACTION_TYPES.EXPENSE);

  const totalIncome = parseFloat(incomeRow?.total || 0);
  const totalExpenses = parseFloat(expenseRow?.total || 0);

  return {
    totalIncome,
    totalExpenses,
    netBalance: parseFloat((totalIncome - totalExpenses).toFixed(2)),
    transactionCount: {
      income: parseInt(incomeRow?.count || 0),
      expense: parseInt(expenseRow?.count || 0),
      total: parseInt((incomeRow?.count || 0)) + parseInt((expenseRow?.count || 0)),
    },
  };
};

/**
 * Category-wise totals grouped by transaction type.
 * Returns a nested structure: { income: [...], expense: [...] }
 */
const getCategoryBreakdown = async ({ startDate, endDate } = {}) => {
  const where = {};
  if (startDate || endDate) {
    where.date = {};
    if (startDate) where.date[Op.gte] = startDate;
    if (endDate) where.date[Op.lte] = endDate;
  }

  const rows = await Transaction.findAll({
    where,
    attributes: [
      "type",
      "category",
      [fn("SUM", col("amount")), "total"],
      [fn("COUNT", col("id")), "count"],
    ],
    group: ["type", "category"],
    order: [["type"], [literal("total"), "DESC"]],
    raw: true,
  });

  const grouped = { income: [], expense: [] };
  rows.forEach((row) => {
    const entry = {
      category: row.category,
      total: parseFloat(row.total),
      count: parseInt(row.count),
    };
    if (row.type === TRANSACTION_TYPES.INCOME) grouped.income.push(entry);
    else grouped.expense.push(entry);
  });

  return grouped;
};

/**
 * Monthly or weekly trend data for the past N periods.
 * Returns array of { period, income, expense, net } suitable for charting.
 */
const getTrends = async ({ period = "monthly", months = 6 } = {}) => {
  const since = new Date();
  since.setMonth(since.getMonth() - parseInt(months));

  // SQLite strftime format based on period
  const fmt = period === "weekly" ? "%Y-%W" : "%Y-%m";

  const rows = await Transaction.findAll({
    where: { date: { [Op.gte]: since } },
    attributes: [
      [fn("strftime", fmt, col("date")), "period"],
      "type",
      [fn("SUM", col("amount")), "total"],
      [fn("COUNT", col("id")), "count"],
    ],
    group: ["period", "type"],
    order: [[literal("period"), "ASC"]],
    raw: true,
  });

  // Pivot rows into period → { income, expense, net }
  const periodMap = {};
  rows.forEach(({ period: p, type, total, count }) => {
    if (!periodMap[p]) periodMap[p] = { period: p, income: 0, expense: 0, net: 0, count: 0 };
    const amount = parseFloat(total);
    if (type === TRANSACTION_TYPES.INCOME) {
      periodMap[p].income = amount;
    } else {
      periodMap[p].expense = amount;
    }
    periodMap[p].count += parseInt(count);
  });

  return Object.values(periodMap).map((entry) => ({
    ...entry,
    net: parseFloat((entry.income - entry.expense).toFixed(2)),
  }));
};

/**
 * Recent activity — last N transactions ordered by date then creation.
 */
const getRecentActivity = async (limit = 10) => {
  const parsed = Math.min(Math.max(parseInt(limit) || 10, 1), 50);
  return Transaction.findAll({
    order: [
      ["date", "DESC"],
      ["createdAt", "DESC"],
    ],
    limit: parsed,
  });
};

/**
 * Savings rate = (income - expenses) / income * 100
 * Returns current month and rolling 6-month figures.
 */
const getSavingsInsights = async () => {
  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const [monthRows, allRows] = await Promise.all([
    Transaction.findAll({
      where: {
        date: {
          [Op.gte]: `${thisMonth}-01`,
          [Op.lte]: `${thisMonth}-31`,
        },
      },
      attributes: ["type", [fn("SUM", col("amount")), "total"]],
      group: ["type"],
      raw: true,
    }),
    Transaction.findAll({
      where: { date: { [Op.gte]: sixMonthsAgo } },
      attributes: ["type", [fn("SUM", col("amount")), "total"]],
      group: ["type"],
      raw: true,
    }),
  ]);

  const calcRate = (rows) => {
    const income = parseFloat(rows.find((r) => r.type === "income")?.total || 0);
    const expense = parseFloat(rows.find((r) => r.type === "expense")?.total || 0);
    const rate = income > 0 ? (((income - expense) / income) * 100).toFixed(2) : "0.00";
    return { income, expense, net: income - expense, savingsRate: parseFloat(rate) };
  };

  return {
    currentMonth: calcRate(monthRows),
    rollingsixMonths: calcRate(allRows),
  };
};

module.exports = {
  getSummary,
  getCategoryBreakdown,
  getTrends,
  getRecentActivity,
  getSavingsInsights,
};
