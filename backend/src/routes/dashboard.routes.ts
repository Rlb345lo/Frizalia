import { Router } from "express";

import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarAdministrador } from "../middlewares/admin.middleware.js";

import { obtenerResumen } from "../controllers/dashboard.controller.js";

const router = Router();

// Solo administradores autenticados y activos
router.get("/resumen", verificarToken, verificarAdministrador, obtenerResumen);

export default router;
