const { Op, fn, col, literal } = require("sequelize");
const { Transaction } = require("../models");
const { TRANSACTION_TYPES } = require("../config/constants");

/**
 * Fetch paginated, filtered list of transactions.
 * Supports: type, category, date range, full-text search on notes.
 */
const getAllTransactions = async ({
  page = 1,
  limit = 10,
  type,
  category,
  startDate,
  endDate,
  search,
} = {}) => {
  const offset = (parseInt(page) - 1) * parseInt(limit);
  const where = {};

  if (type) where.type = type;
  if (category) where.category = category;

  if (startDate || endDate) {
    where.date = {};
    if (startDate) where.date[Op.gte] = startDate;
    if (endDate) where.date[Op.lte] = endDate;
  }

  if (search) {
    where.notes = { [Op.like]: `%${search}%` };
  }

  const { count, rows } = await Transaction.findAndCountAll({
    where,
    limit: parseInt(limit),
    offset,
    order: [
      ["date", "DESC"],
      ["createdAt", "DESC"],
    ],
  });

  return {
    transactions: rows,
    meta: {
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / parseInt(limit)),
    },
  };
};

/**
 * Fetch a single transaction by ID.
 * Throws 404 if not found (respects soft-delete default scope).
 */
const getTransactionById = async (id) => {
  const transaction = await Transaction.findByPk(id);
  if (!transaction) {
    const err = new Error("Transaction not found");
    err.statusCode = 404;
    throw err;
  }
  return transaction;
};

/**
 * Create a new financial record.
 */
const createTransaction = async ({ amount, type, category, date, notes, userId }) => {
  const transaction = await Transaction.create({
    amount,
    type,
    category,
    date,
    notes: notes || null,
    userId,
  });
  return transaction;
};

/**
 * Update allowed fields of an existing transaction.
 */
const updateTransaction = async (id, updates) => {
  const transaction = await getTransactionById(id);

  const allowed = ["amount", "type", "category", "date", "notes"];
  const filtered = Object.fromEntries(
    Object.entries(updates).filter(([k]) => allowed.includes(k))
  );

  await transaction.update(filtered);
  return transaction;
};

/**
 * Soft-delete a transaction (sets isDeleted = true).
 * Record is retained for audit purposes.
 */
const deleteTransaction = async (id) => {
  const transaction = await getTransactionById(id);
  await transaction.update({ isDeleted: true });
  return transaction;
};

module.exports = {
  getAllTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};
