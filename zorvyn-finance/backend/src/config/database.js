const { Sequelize } = require("sequelize");
const path = require("path");
const fs = require("fs");
const logger = require("../utils/logger");

// Ensure data directory exists
const dataDir = path.join(__dirname, "../../data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const sequelize = new Sequelize({
  dialect: process.env.DB_DIALECT || "sqlite",
  storage: process.env.DB_STORAGE || path.join(dataDir, "finance.db"),
  logging: (msg) => {
    if (process.env.NODE_ENV === "development") {
      logger.debug(msg);
    }
  },
  define: {
    underscored: false,
    freezeTableName: true,
    timestamps: true,
  },
});

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    logger.info("Database connection established successfully.");
    await sequelize.sync({ alter: process.env.NODE_ENV === "development" });
    logger.info("Database synced.");
  } catch (error) {
    logger.error("Unable to connect to database:", error);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
