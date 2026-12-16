import { promisify } from "util";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

import Financa from "../model/financa.js";
import User from "../model/user.js";
import conexao from "../database/bd.js";
import { QueryTypes } from "sequelize";

// ==================
// -----Cadastro-----
// ==================



export const cadastro = async (req, res) => {
    console.log("Cadastro");

    try {
        const name = req.body.nome;
        const email = req.body.email;
        const pass = req.body.senha;

        const passHash = await bcrypt.hash(pass, 8);

        const novoUsuario = await User.create({
            nome: name,       // ALTERADO: campo correto do model
            email: email,
            senha: passHash    // ALTERADO: salva a senha criptografada
        });

        // ALTERADO: usa o ID real do usuário cadastrado
        const token = jwt.sign(
            { id: novoUsuario.id_usuario },
            process.env.JWT_SECRETO,
            {
                expiresIn: process.env.JWT_TIEMPO_EXPIRA
            }
        );

        const cookie = {
            httpOnly: true,
            maxAge: Number(process.env.JWT_COOKIE_EXPIRES) * 24 * 60 * 60 * 1000
        };

        res.cookie("jwt", token, cookie);

        return res.redirect("/receita"); // ALTERADO

    } catch (error) {
        console.log("Erro no cadastro:", error);
        return res.redirect("/cadastro");
    }
};


// ==================
// -------Login------
// ==================

export const login = async (req, res) => {
    try {
        const pass = req.body.senha;
        const user = req.body.email;

        if (!user || !pass) {
            return res.render("login", {
                alert: true,
                alertTitle: "Advertência",
                alertMenssagem: "Informe usuário e senha.",
                alertIcon: "info",
                showConfirmButton: true,
                timer: false,
                rota: "login"
            });
        }

        const [usuario] = await conexao.query(
            "SELECT * FROM usuarios WHERE email = $1",
            {
                bind: [user],
                type: QueryTypes.SELECT
            }
        );

        if (!usuario || !(await bcrypt.compare(pass, usuario.senha))) {
            return res.render("login", {
                alert: true,
                alertTitle: "Advertência",
                alertMenssagem: "Senha ou Email Incorretos.",
                alertIcon: "info",
                showConfirmButton: true,
                timer: false,
                rota: "login"
            });
        }

        const token = jwt.sign(
            { id: usuario.id_usuario },
            process.env.JWT_SECRETO,
            {
                expiresIn: process.env.JWT_TIEMPO_EXPIRA
            }
        );

        const cookie = {
            httpOnly: true,
            maxAge: Number(process.env.JWT_COOKIE_EXPIRES) * 24 * 60 * 60 * 1000
        };

        res.cookie("jwt", token, cookie);

        return res.redirect("/receita");

    } catch (error) {
        console.log("Erro no login:", error);
        return res.redirect("/login");
    }
};

// ==================
// --Autenticação----
// ==================

export const isAuthenticated = async (req, res, next) => {
    console.log("Verificando autenticação");

    const token = req.cookies.jwt;

    if (!token) {
        return res.redirect("/login");
    }

    try {
        const decodificado = await promisify(jwt.verify)(
            token,
            process.env.JWT_SECRETO
        );

        const [usuario] = await conexao.query(
            "SELECT * FROM usuarios WHERE id_usuario = $1",
            {
                bind: [decodificado.id],
                type: QueryTypes.SELECT
            }
        );

        if (!usuario) {
            return res.redirect("/login");
        }

        req.user = usuario;

        return next();

    } catch (error) {
        console.log("Erro na autenticação:", error);
        return res.redirect("/login");
    }
};

// ==================
// -------Logout-----
// ==================

export const logout = async (req, res) => {
    res.clearCookie("jwt");
    return res.redirect("/login");
};

// ==================
// -----Finanças-----
// ==================

// Cadastro de receita
export const receita = async (req, res) => {
    console.log("receita");

    try { // ALTERADO: agora também trata erros do token e da consulta


        const nome = req.body.nomeR;
        const valor = req.body.valorR;
        const data = req.body.dataR || req.body.data;

        await Financa.create({
            descricao: nome,
            valor: valor,
            data: data || null,
            tipo: "receita",
         // Alterado: usa o nome correto do campo do model
id_usuario: req.user.id_usuario// ALTERADO: usa o ID da coluna do usuário
        });

        return res.redirect("/dashbord");

    } catch (error) {
        console.log("Erro ao cadastrar receita:", error);
        return res.status(500).send("Erro ao cadastrar receita.");
    }
};

// Cadastro de despesa
export const despesas = async (req, res) => {
    console.log("despesas");

    try {
        const nome = req.body.nomeD;
        const valor = req.body.valorD;
        const data = req.body.dataD || req.body.data;

        await Financa.create({
            descricao: nome,
            valor: valor,
            data: data || null,
            tipo: "despesa",
        // Alterado: usa o nome correto do campo do model
id_usuario: req.user.id_usuario
        });

        return res.redirect("/dashbord");

    } catch (error) {
        console.log("Erro ao cadastrar despesa:", error);
        return res.status(500).send("Erro ao cadastrar despesa.");
    }
};

// ==================
// -----Dashboard----
// ==================
export const dashbord = async (req, res) => {
    try {
        // Busca as receitas cadastradas do usuário logado
        const Receita = await Financa.findAll({
            where: { tipo: "receita", id_usuario: req.user.id_usuario }
        });

        // Busca as despesas cadastradas do usuário logado
        const Despesa = await Financa.findAll({
            where: { tipo: "despesa", id_usuario: req.user.id_usuario }
        });

        // Soma somente as receitas do usuário logado
        const [resultadoR] = await conexao.query(`
            SELECT COALESCE(SUM(valor), 0) AS "valorR"
            FROM transacoes
            WHERE tipo = 'receita' AND id_usuario = $1;
        `, {
            bind: [req.user.id_usuario], // ALTERADO: informa o ID do usuário
            type: QueryTypes.SELECT
        });

        // Soma somente as despesas do usuário logado
        const [resultadoD] = await conexao.query(`
            SELECT COALESCE(SUM(valor), 0) AS "totalD"
            FROM transacoes
            WHERE tipo = 'despesa' AND id_usuario = $1;
        `, {
            bind: [req.user.id_usuario], // ALTERADO: informa o ID do usuário
            type: QueryTypes.SELECT
        });

        // Recebe o saldo calculado pelo middleware saldoAtual
        const resultadoS = req.resultadoS;

        // Envia os resultados para o EJS
        return res.render("dashbord", {
            Receita,
            Despesa,
            resultadoR,
            resultadoD,
            resultadoS
        });

    } catch (error) {
        console.log("Erro ao carregar dashboard:", error);
        return res.status(500).send("Erro ao carregar o dashboard.");
    }
};

// ==================
// ----Saldo Atual---
// ==================

export const saldoAtual = async (req, res, next) => {
    console.log("saldoTotal");

    try {
        // Calcula receitas menos despesas
        const [resultadoS] = await conexao.query(`
            SELECT
                (
                    SELECT COALESCE(SUM(valor), 0)
                    FROM transacoes
                    WHERE tipo = 'receita' AND id_usuario = $1
                )
                -
                (
                    SELECT COALESCE(SUM(valor), 0)
                    FROM transacoes
                    WHERE tipo = 'despesa' AND id_usuario = $1
                )
                AS saldo;
        `, {
             bind: [req.user.id_usuario],
            type: QueryTypes.SELECT
        });

        // Guarda o resultado para a próxima função
        req.resultadoS = resultadoS;

        // Continua para dashbord
        return next();

    } catch (error) {
        console.log("Erro ao calcular saldo:", error);
        return res.status(500).send("Erro ao calcular o saldo.");
    }
};

// ==================
// -----Histórico----
// ==================

export const historico = async (req, res) => {
    try {
        // Busca todas as movimentações do usuário logado
        const movimentacoes = await Financa.findAll({
            where: { id_usuario: req.user.id_usuario }, // ALTERADO: remove o filtro por tipo
            order: [["data", "DESC"]]
        });

        // Envia as movimentações para a página
        return res.render("historico", {
            movimentacoes
        });

    } catch (error) {
        console.log("Erro ao carregar histórico:", error);
        return res.status(500).send("Erro ao carregar o histórico.");
    }
};