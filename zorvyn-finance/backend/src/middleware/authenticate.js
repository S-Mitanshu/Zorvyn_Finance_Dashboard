const jwt = require("jsonwebtoken");
const { User } = require("../models");
const { sendError } = require("../utils/response");
const { HTTP_STATUS, USER_STATUS } = require("../config/constants");

/**
 * authenticate — verifies JWT token and attaches user to req.user.
 * Rejects if the token is missing, invalid, or user is inactive.
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return sendError(res, {
        status: HTTP_STATUS.UNAUTHORIZED,
        message: "Authentication required. Provide a Bearer token.",
      });
    }

    const token = authHeader.split(" ")[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      const message =
        err.name === "TokenExpiredError"
          ? "Session expired. Please log in again."
          : "Invalid token. Please log in again.";
      return sendError(res, { status: HTTP_STATUS.UNAUTHORIZED, message });
    }

    const user = await User.scope("withPassword").findByPk(decoded.userId);

    if (!user) {
      return sendError(res, {
        status: HTTP_STATUS.UNAUTHORIZED,
        message: "User no longer exists.",
      });
    }

    if (user.status === USER_STATUS.INACTIVE) {
      return sendError(res, {
        status: HTTP_STATUS.FORBIDDEN,
        message: "Your account has been deactivated. Contact an admin.",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { authenticate };
