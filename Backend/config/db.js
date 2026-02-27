import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: "mysql",
    logging: false, // Set to console.log to see SQL queries
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);

const connectDb = async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ MySQL Database Connected Successfully");
  } catch (error) {
    console.error("❌ Unable to connect to the MySQL database:", error.message);
  }
};

export { sequelize };
export default connectDb;