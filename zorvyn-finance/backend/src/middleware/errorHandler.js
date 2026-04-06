const { ValidationError, UniqueConstraintError } = require("sequelize");
const { sendError } = require("../utils/response");
const { HTTP_STATUS } = require("../config/constants");
const logger = require("../utils/logger");

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  logger.error(`${req.method} ${req.path} → ${err.message}`, err);

  // Sequelize validation errors
  if (err instanceof ValidationError) {
    const errors = err.errors.map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return sendError(res, {
      status: HTTP_STATUS.UNPROCESSABLE,
      message: "Validation failed",
      errors,
    });
  }

  // Sequelize unique constraint
  if (err instanceof UniqueConstraintError) {
    const field = err.errors[0]?.path || "field";
    return sendError(res, {
      status: HTTP_STATUS.CONFLICT,
      message: `${field} already exists`,
    });
  }

  // Default server error
  const status = err.statusCode || err.status || HTTP_STATUS.INTERNAL_ERROR;
  const message =
    process.env.NODE_ENV === "production"
      ? "Something went wrong. Please try again."
      : err.message || "Internal server error";

  return sendError(res, { status, message });
};

module.exports = { errorHandler };
