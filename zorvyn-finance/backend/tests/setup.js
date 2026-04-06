process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test_jwt_secret_zorvyn";
process.env.JWT_EXPIRES_IN = "1h";
process.env.DB_DIALECT = "sqlite";
process.env.DB_STORAGE = ":memory:";

const { sequelize } = require("../src/config/database");
require("../src/models/index");

// Sync DB before all tests run
beforeAll(async () => {
  await sequelize.sync({ force: true });
});

// Clean all tables between test files
afterEach(async () => {
  const models = Object.values(sequelize.models);
  for (const model of models) {
    await model.destroy({ where: {}, truncate: true, cascade: true });
  }
});

// Close connection after all tests
afterAll(async () => {
  await sequelize.close();
});
