const { PERMISSIONS } = require("../config/constants");
const { sendError } = require("../utils/response");
const { HTTP_STATUS } = require("../config/constants");

/**
 * authorize(...requiredPermissions)
 * Factory that returns middleware checking if req.user has ALL listed permissions.
 *
 * Usage:
 *   router.post("/", authenticate, authorize("transaction:create"), controller)
 */
const authorize = (...requiredPermissions) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, {
        status: HTTP_STATUS.UNAUTHORIZED,
        message: "Authentication required.",
      });
    }

    const userPermissions = PERMISSIONS[req.user.role] || [];

    const hasAll = requiredPermissions.every((perm) =>
      userPermissions.includes(perm)
    );

    if (!hasAll) {
      return sendError(res, {
        status: HTTP_STATUS.FORBIDDEN,
        message: `Access denied. Required permission(s): ${requiredPermissions.join(", ")}`,
      });
    }

    next();
  };
};

/**
 * requireRole(...roles)
 * Simpler role-level gate when you only need to check the role string.
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return sendError(res, {
        status: HTTP_STATUS.FORBIDDEN,
        message: `Access denied. Required role(s): ${roles.join(", ")}`,
      });
    }
    next();
  };
};

module.exports = { authorize, requireRole };
