import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Payment = sequelize.define("Payment", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  method: {
    type: DataTypes.ENUM("Google Pay", "PhonePe", "Paytm", "Card Payment", "UPI", "Cash"),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM("success", "failed", "pending"),
    defaultValue: "success",
  },
  transactionId: {
    type: DataTypes.STRING,
  },
  notes: {
    type: DataTypes.TEXT,
  },
  meta: {
    type: DataTypes.JSON,
  },
}, {
  timestamps: true,
});

export default Payment;
