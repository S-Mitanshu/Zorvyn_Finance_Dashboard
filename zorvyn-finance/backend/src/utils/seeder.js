require("dotenv").config({ path: require("path").join(__dirname, "../../.env") });
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const { connectDB, sequelize } = require("../config/database");
const User = require("../models/User");
const Transaction = require("../models/Transaction");
const { ROLES, TRANSACTION_TYPES, CATEGORIES, USER_STATUS } = require("../config/constants");
const logger = require("./logger");

const seed = async () => {
  await connectDB();

  // Clear existing data (dev only)
  await sequelize.sync({ force: true });

  const hashedPassword = await bcrypt.hash("password123", 12);

  // ── Seed Users ──────────────────────────────────────────────────────────────
  const adminId = uuidv4();
  const analystId = uuidv4();
  const viewerId = uuidv4();

  await User.bulkCreate([
    {
      id: adminId,
      name: "Alice Admin",
      email: "admin@zorvyn.com",
      password: hashedPassword,
      role: ROLES.ADMIN,
      status: USER_STATUS.ACTIVE,
    },
    {
      id: analystId,
      name: "Bob Analyst",
      email: "analyst@zorvyn.com",
      password: hashedPassword,
      role: ROLES.ANALYST,
      status: USER_STATUS.ACTIVE,
    },
    {
      id: viewerId,
      name: "Carol Viewer",
      email: "viewer@zorvyn.com",
      password: hashedPassword,
      role: ROLES.VIEWER,
      status: USER_STATUS.ACTIVE,
    },
  ]);

  // ── Seed Transactions ───────────────────────────────────────────────────────
  const now = new Date();
  const months = [0, 1, 2, 3, 4, 5];

  const transactions = [];

  months.forEach((monthsAgo) => {
    const date = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 15);

    // Income entries
    transactions.push(
      {
        id: uuidv4(),
        amount: 85000,
        type: TRANSACTION_TYPES.INCOME,
        category: CATEGORIES.SALARY,
        date: date,
        notes: `Monthly salary - ${date.toLocaleString("default", { month: "long" })}`,
        userId: adminId,
      },
      {
        id: uuidv4(),
        amount: 12000,
        type: TRANSACTION_TYPES.INCOME,
        category: CATEGORIES.FREELANCE,
        date: new Date(date.getFullYear(), date.getMonth(), 20),
        notes: "Client project payment",
        userId: adminId,
      },
      // Expense entries
      {
        id: uuidv4(),
        amount: 22000,
        type: TRANSACTION_TYPES.EXPENSE,
        category: CATEGORIES.HOUSING,
        date: new Date(date.getFullYear(), date.getMonth(), 1),
        notes: "Monthly rent",
        userId: adminId,
      },
      {
        id: uuidv4(),
        amount: 8500,
        type: TRANSACTION_TYPES.EXPENSE,
        category: CATEGORIES.FOOD,
        date: new Date(date.getFullYear(), date.getMonth(), 10),
        notes: "Groceries and dining",
        userId: adminId,
      },
      {
        id: uuidv4(),
        amount: 3200,
        type: TRANSACTION_TYPES.EXPENSE,
        category: CATEGORIES.TRANSPORT,
        date: new Date(date.getFullYear(), date.getMonth(), 5),
        notes: "Fuel and cab",
        userId: adminId,
      },
      {
        id: uuidv4(),
        amount: 1500,
        type: TRANSACTION_TYPES.EXPENSE,
        category: CATEGORIES.ENTERTAINMENT,
        date: new Date(date.getFullYear(), date.getMonth(), 18),
        notes: "OTT subscriptions + weekend outing",
        userId: adminId,
      }
    );
  });

  await Transaction.bulkCreate(transactions);

  logger.info("✅ Database seeded successfully!");
  logger.info("──────────────────────────────────────────");
  logger.info("  Admin:    admin@zorvyn.com   / password123");
  logger.info("  Analyst:  analyst@zorvyn.com / password123");
  logger.info("  Viewer:   viewer@zorvyn.com  / password123");
  logger.info("──────────────────────────────────────────");

  process.exit(0);
};

seed().catch((err) => {
  logger.error("Seeding failed:", err);
  process.exit(1);
});
