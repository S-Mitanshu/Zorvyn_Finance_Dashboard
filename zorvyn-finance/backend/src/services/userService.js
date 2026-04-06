const { Op } = require("sequelize");
const { User } = require("../models");
const { USER_STATUS, ROLES } = require("../config/constants");

/**
 * Fetch paginated list of users with optional filters.
 */
const getAllUsers = async ({ page = 1, limit = 10, role, status, search } = {}) => {
  const offset = (parseInt(page) - 1) * parseInt(limit);
  const where = {};

  if (role) where.role = role;
  if (status) where.status = status;
  if (search) {
    where[Op.or] = [
      { name: { [Op.like]: `%${search}%` } },
      { email: { [Op.like]: `%${search}%` } },
    ];
  }

  const { count, rows } = await User.findAndCountAll({
    where,
    limit: parseInt(limit),
    offset,
    order: [["createdAt", "DESC"]],
  });

  return {
    users: rows,
    meta: {
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / limit),
    },
  };
};

/**
 * Fetch a single user by ID.
 */
const getUserById = async (id) => {
  const user = await User.findByPk(id);
  if (!user) {
    const err = new Error("User not found");
    err.statusCode = 404;
    throw err;
  }
  return user;
};

/**
 * Create a new user (admin action).
 */
const createUser = async ({ name, email, password, role = ROLES.VIEWER }) => {
  const existing = await User.findOne({ where: { email } });
  if (existing) {
    const err = new Error("A user with this email already exists");
    err.statusCode = 409;
    throw err;
  }

  const user = await User.create({ name, email, password, role });
  return user;
};

/**
 * Update user fields — name, role, status.
 * Admins cannot deactivate themselves.
 */
const updateUser = async (id, updates, requestingUser) => {
  const user = await getUserById(id);

  // Prevent self-demotion or self-deactivation
  if (requestingUser.id === id) {
    if (updates.role && updates.role !== requestingUser.role) {
      const err = new Error("You cannot change your own role");
      err.statusCode = 400;
      throw err;
    }
    if (updates.status === USER_STATUS.INACTIVE) {
      const err = new Error("You cannot deactivate your own account");
      err.statusCode = 400;
      throw err;
    }
  }

  const allowed = ["name", "role", "status"];
  const filtered = Object.fromEntries(
    Object.entries(updates).filter(([k]) => allowed.includes(k))
  );

  await user.update(filtered);
  return user;
};

/**
 * Soft-delete a user by setting status to inactive.
 * Full deletion is intentionally not exposed to prevent data loss.
 */
const deactivateUser = async (id, requestingUser) => {
  if (requestingUser.id === id) {
    const err = new Error("You cannot deactivate your own account");
    err.statusCode = 400;
    throw err;
  }

  const user = await getUserById(id);
  await user.update({ status: USER_STATUS.INACTIVE });
  return user;
};

module.exports = { getAllUsers, getUserById, createUser, updateUser, deactivateUser };
