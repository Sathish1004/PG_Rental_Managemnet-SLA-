import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const PG = sequelize.define("PG", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: "Title is required" },
    },
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0,
    },
  },
  // Flattened location
  address: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  city: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: "Chennai",
  },
  area: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  pincode: {
    type: DataTypes.STRING,
    validate: {
      is: /^[0-9]{6}$/,
    },
  },
  gender: {
    type: DataTypes.ENUM("boys", "girls", "both"),
    allowNull: false,
  },
  // JSON columns for arrays
  amenities: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
  images: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
  // Flattened capacity
  totalCapacity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
    },
  },
  availableCapacity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 0,
    },
  },
  // Flattened contactInfo
  contactPhone: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  contactEmail: {
    type: DataTypes.STRING,
  },
  // Nearby as JSON
  nearby: {
    type: DataTypes.JSON,
    defaultValue: {},
  },
  highlights: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
  // Flattened rating
  averageRating: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  ratingCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
}, {
  timestamps: true,
});

// Relationships will be defined in a central place or after all models are loaded
export default PG;
