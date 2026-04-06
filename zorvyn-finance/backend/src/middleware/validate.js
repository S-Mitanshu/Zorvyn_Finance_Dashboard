const { validationResult } = require("express-validator");
const { sendError } = require("../utils/response");
const { HTTP_STATUS } = require("../config/constants");

/**
 * validate — runs after express-validator chains.
 * If errors exist, returns a 422 with a structured error list.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((e) => ({
      field: e.path,
      message: e.msg,
    }));
    return sendError(res, {
      status: HTTP_STATUS.UNPROCESSABLE,
      message: "Validation failed",
      errors: formatted,
    });
  }
  next();
};

module.exports = { validate };
