const { app, connectDB } = require("./app");
const logger = require("./utils/logger");

const PORT = parseInt(process.env.PORT) || 3000;

(async () => {
  await connectDB();

  const server = app.listen(PORT, () => {
    logger.info("──────────────────────────────────────────────");
    logger.info(`🚀  Zorvyn Finance API is running`);
    logger.info(`    URL  : http://localhost:${PORT}`);
    logger.info(`    ENV  : ${process.env.NODE_ENV || "development"}`);
    logger.info(`    Docs : http://localhost:${PORT}/api`);
    logger.info("──────────────────────────────────────────────");
  });

  // Graceful shutdown
  const shutdown = (signal) => {
    logger.info(`${signal} received. Shutting down gracefully...`);
    server.close(() => {
      logger.info("HTTP server closed.");
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
})();
