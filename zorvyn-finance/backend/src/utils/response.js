/**
 * Standardized API response wrapper.
 * All responses follow a consistent shape:
 *   { success, message, data, meta }
 */

const sendSuccess = (res, { status = 200, message = "Success", data = null, meta = null } = {}) => {
  const payload = { success: true, message };
  if (data !== null) payload.data = data;
  if (meta !== null) payload.meta = meta;
  return res.status(status).json(payload);
};

const sendError = (res, { status = 500, message = "Internal server error", errors = null } = {}) => {
  const payload = { success: false, message };
  if (errors !== null) payload.errors = errors;
  return res.status(status).json(payload);
};

module.exports = { sendSuccess, sendError };
