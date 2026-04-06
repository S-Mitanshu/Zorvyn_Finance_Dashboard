const jwt = require("jsonwebtoken");
const { User } = require("../models");
const { USER_STATUS } = require("../config/constants");

/**
 * Generates a signed JWT for the given user ID.
 */
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "24h",
  });
};

/**
 * Authenticates a user by email/password.
 * Returns { user, token } or throws with an appropriate message.
 */
const loginUser = async (email, password) => {
  // Include password for comparison
  const user = await User.scope("withPassword").findOne({ where: { email } });

  if (!user) {
    const err = new Error("Invalid email or password");
    err.statusCode = 401;
    throw err;
  }

  if (user.status === USER_STATUS.INACTIVE) {
    const err = new Error("Your account is deactivated. Contact an admin.");
    err.statusCode = 403;
    throw err;
  }

  const isMatch = await user.verifyPassword(password);
  if (!isMatch) {
    const err = new Error("Invalid email or password");
    err.statusCode = 401;
    throw err;
  }

  // Update last login timestamp
  await user.update({ lastLoginAt: new Date() });

  const token = generateToken(user.id);

  return { user: user.toSafeObject(), token };
};

module.exports = { loginUser, generateToken };
