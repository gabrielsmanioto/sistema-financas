
import express from "express";
import cookieParser from "cookie-parser";

import router from "./routers/routes.js";

const app = express();

app.use(express.static("public"));
// Libera CSS, JS, imagens etc.

app.use(express.urlencoded({ extended: true }));
// Permite receber dados dos formulários.

app.use(cookieParser());
// Permite ler os cookies usando req.cookies.

app.set("view engine", "ejs");

app.use("/", router);
// Registra as rotas antes de iniciar o servidor.

app.listen(3000, () => {
    console.log("Sucesso: http://localhost:3000");
});
