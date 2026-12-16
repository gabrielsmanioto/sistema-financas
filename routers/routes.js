import express from "express";
import * as autocontrole from "../Controller/autoController.js";

const router = express.Router();

router.get("/cadastro", (req, res) => {
    res.render("cadastro");
});

router.get("/login", (req, res) => {
    res.render("login");
});

// Dashboard: calcula o saldo antes de renderizar

router.get("/dashbord",(req,res) =>{
    res.render("dashbord")
})
router.get("/dashbord",autocontrole.isAuthenticated, autocontrole.saldoAtual, autocontrole.dashbord)



router.get("/receita", (req, res) => {
    res.render("receita");
});

// Cada formulário chama seu próprio controller
router.post("/receitas", autocontrole.isAuthenticated,autocontrole.receita);
router.post("/despesas",  autocontrole.isAuthenticated, autocontrole.despesas);

router.post("/cadastro", autocontrole.cadastro);
router.post("/login", autocontrole.login);
router.get("/logout", autocontrole.logout);
// Histórico
router.get("/historico",autocontrole.isAuthenticated, autocontrole.historico);

export default router;