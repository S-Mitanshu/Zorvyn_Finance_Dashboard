const User = require("./User");
const Transaction = require("./Transaction");

// ── Associations ──────────────────────────────────────────────────────────────
User.hasMany(Transaction, {
  foreignKey: "userId",
  as: "transactions",
  onDelete: "CASCADE",
});

Transaction.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

module.exports = { User, Transaction };
