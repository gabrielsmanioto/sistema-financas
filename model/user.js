
import sequelize from "../database/bd.js";
import { DataTypes } from "sequelize";

const User = sequelize.define("user", {
    id_usuario: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true, // Alterado: gera o ID automaticamente
        allowNull: false
    },
    nome: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    email: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    senha: {
        type: DataTypes.STRING(255), // Alterado: permite armazenar o hash do bcrypt
        allowNull: true
    }
}, {
    tableName: "usuarios",
    timestamps: false
});

export default User;
