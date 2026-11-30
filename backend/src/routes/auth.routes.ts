import { Router } from "express";

import {
  registro,
  registroAdmin,
  login,
  perfil,
  editarPerfil,
} from "../controllers/auth.controller.js";

import {
  verificarToken,
} from "../middlewares/auth.middleware.js";

const router = Router();

// Registrar un nuevo cliente
router.post("/registro", registro);
router.post("/registro-admin", registroAdmin);

// Iniciar sesión
router.post("/login", login);

// Consultar perfil del usuario autenticado
router.get("/perfil", verificarToken, perfil);

router.patch("/perfil", verificarToken, editarPerfil);

export default router;
