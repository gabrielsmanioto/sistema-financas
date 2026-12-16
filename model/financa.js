
import sequelize from "../database/bd.js";
import { DataTypes } from "sequelize";

const Financa = sequelize.define("financa", {
    id_transacao: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    descricao: {
        type: DataTypes.STRING(100)
    },
    valor: {
        type: DataTypes.NUMERIC(10, 2)
    },
    tipo: {
        type: DataTypes.STRING(20)
    },
    data: {
        type: DataTypes.DATEONLY
    },
    // Alterado: associa a transação ao usuário
    id_usuario: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: "usuarios",
            key: "id_usuario"
        }
    }
}, {
    tableName: "transacoes",
    timestamps: false
});

export default Financa;
