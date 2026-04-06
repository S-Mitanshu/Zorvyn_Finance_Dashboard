const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const { TRANSACTION_TYPES, CATEGORIES } = require("../config/constants");

const Transaction = sequelize.define(
  "Transaction",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      validate: {
        isDecimal: { msg: "Amount must be a valid number" },
        min: { args: [0.01], msg: "Amount must be greater than 0" },
        max: { args: [999999999.99], msg: "Amount exceeds maximum limit" },
      },
    },
    type: {
      type: DataTypes.ENUM(...Object.values(TRANSACTION_TYPES)),
      allowNull: false,
      validate: {
        notEmpty: { msg: "Type is required" },
      },
    },
    category: {
      type: DataTypes.ENUM(...Object.values(CATEGORIES)),
      allowNull: false,
      validate: {
        notEmpty: { msg: "Category is required" },
      },
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      validate: {
        isDate: { msg: "Date must be a valid date" },
      },
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
      validate: {
        len: { args: [0, 500], msg: "Notes cannot exceed 500 characters" },
      },
    },
    isDeleted: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: "Soft delete flag",
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
    },
  },
  {
    tableName: "transactions",
    defaultScope: {
      where: { isDeleted: false },
    },
    scopes: {
      withDeleted: { where: {} },
    },
    indexes: [
      { fields: ["userId"] },
      { fields: ["date"] },
      { fields: ["type"] },
      { fields: ["category"] },
      { fields: ["isDeleted"] },
    ],
  }
);

module.exports = Transaction;
