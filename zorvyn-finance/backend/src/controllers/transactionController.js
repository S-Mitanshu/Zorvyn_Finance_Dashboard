const transactionService = require("../services/transactionService");
const { sendSuccess } = require("../utils/response");
const { HTTP_STATUS } = require("../config/constants");

/**
 * GET /api/transactions
 * Query: page, limit, type, category, startDate, endDate, search
 */
const listTransactions = async (req, res, next) => {
  try {
    const { page, limit, type, category, startDate, endDate, search } = req.query;
    const result = await transactionService.getAllTransactions({
      page,
      limit,
      type,
      category,
      startDate,
      endDate,
      search,
    });

    return sendSuccess(res, {
      message: "Transactions fetched successfully",
      data: result.transactions,
      meta: result.meta,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/transactions/:id
 */
const getTransaction = async (req, res, next) => {
  try {
    const transaction = await transactionService.getTransactionById(req.params.id);
    return sendSuccess(res, {
      message: "Transaction fetched successfully",
      data: transaction,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/transactions  [Admin only]
 * Body: { amount, type, category, date, notes? }
 */
const createTransaction = async (req, res, next) => {
  try {
    const { amount, type, category, date, notes } = req.body;
    const transaction = await transactionService.createTransaction({
      amount,
      type,
      category,
      date,
      notes,
      userId: req.user.id,
    });

    return sendSuccess(res, {
      status: HTTP_STATUS.CREATED,
      message: "Transaction created successfully",
      data: transaction,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/transactions/:id  [Admin only]
 * Body: any subset of { amount, type, category, date, notes }
 */
const updateTransaction = async (req, res, next) => {
  try {
    const transaction = await transactionService.updateTransaction(req.params.id, req.body);
    return sendSuccess(res, {
      message: "Transaction updated successfully",
      data: transaction,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/transactions/:id  [Admin only]
 * Performs a soft delete (isDeleted = true).
 */
const deleteTransaction = async (req, res, next) => {
  try {
    await transactionService.deleteTransaction(req.params.id);
    return sendSuccess(res, {
      message: "Transaction deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listTransactions,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};
