
import { Sequelize } from "sequelize";
import dotenv from "dotenv";

// Carrega as variáveis do arquivo .env
dotenv.config({ path: "./.env/.env" });

const sequelize = new Sequelize(
    process.env.BD_DATABASE, // nome do banco de dados
    process.env.BD_USER,
    process.env.BD_PASS,
    {
        host: process.env.BD_HOST,
        port: 5432,
        dialect: "postgres"
    }
);

try {
    await sequelize.authenticate();
    console.log("Foi!");
} catch (error) {
    console.log(error);
}

export default sequelize;
