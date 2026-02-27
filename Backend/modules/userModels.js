import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Film = sequelize.define("Film", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    favhero: DataTypes.STRING,
    networth: DataTypes.STRING,
    field: DataTypes.STRING,
    city: DataTypes.STRING,
    Currentwork: DataTypes.STRING,
});

export default Film;