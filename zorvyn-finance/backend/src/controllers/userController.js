const userService = require("../services/userService");
const { sendSuccess, sendError } = require("../utils/response");
const { HTTP_STATUS } = require("../config/constants");

/**
 * GET /api/users
 * Query: page, limit, role, status, search
 */
const listUsers = async (req, res, next) => {
  try {
    const { page, limit, role, status, search } = req.query;
    const result = await userService.getAllUsers({ page, limit, role, status, search });

    return sendSuccess(res, {
      message: "Users fetched successfully",
      data: result.users,
      meta: result.meta,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/users/:id
 */
const getUser = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id);
    return sendSuccess(res, {
      message: "User fetched successfully",
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/users
 * Body: { name, email, password, role }
 */
const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const user = await userService.createUser({ name, email, password, role });

    return sendSuccess(res, {
      status: HTTP_STATUS.CREATED,
      message: "User created successfully",
      data: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/users/:id
 * Body: { name?, role?, status? }
 */
const updateUser = async (req, res, next) => {
  try {
    const user = await userService.updateUser(req.params.id, req.body, req.user);
    return sendSuccess(res, {
      message: "User updated successfully",
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/users/:id
 * Soft-deactivates the user (does not physically delete).
 */
const deactivateUser = async (req, res, next) => {
  try {
    await userService.deactivateUser(req.params.id, req.user);
    return sendSuccess(res, {
      message: "User deactivated successfully",
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { listUsers, getUser, createUser, updateUser, deactivateUser };
