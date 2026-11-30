import { Router } from "express";

import {
  crearVenta,
  listarVentas,
  consultarVenta,
} from "../controllers/ventas.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";

import { verificarAdministrador } from "../middlewares/admin.middleware.js";

const router = Router();

// Verificar que exista un token JWT valido.
router.use(verificarToken);

// Verificar que el usuario sea administrador.
router.use(verificarAdministrador);

router.post("/", crearVenta);

router.get("/", listarVentas);

router.get("/:id", consultarVenta);

export default router;
