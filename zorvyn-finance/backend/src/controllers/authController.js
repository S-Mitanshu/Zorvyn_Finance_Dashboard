const { loginUser } = require("../services/authService");
const { createUser } = require("../services/userService");
const { sendSuccess, sendError } = require("../utils/response");
const { HTTP_STATUS } = require("../config/constants");

/**
 * POST /api/auth/login
 * Body: { email, password }
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { user, token } = await loginUser(email, password);

    return sendSuccess(res, {
      status: HTTP_STATUS.OK,
      message: "Login successful",
      data: { user, token },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/register
 * Body: { name, email, password, role? }
 * Note: Open registration defaults to 'viewer'. Admin creation happens via /users.
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const user = await createUser({ name, email, password });

    return sendSuccess(res, {
      status: HTTP_STATUS.CREATED,
      message: "Registration successful",
      data: { user: user.toSafeObject() },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's profile.
 */
const getMe = async (req, res, next) => {
  try {
    return sendSuccess(res, {
      status: HTTP_STATUS.OK,
      message: "Profile fetched",
      data: { user: req.user.toSafeObject() },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { login, register, getMe };
