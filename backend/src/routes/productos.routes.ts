import { Router } from "express";

import {
  obtenerProductos,
  obtenerProductoPorId,
  registrarProducto,
  editarProducto,
} from "../controllers/productos.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";

import { verificarAdministrador } from "../middlewares/admin.middleware.js";

const router = Router();

// GET /api/productos
router.get("/", obtenerProductos);

// POST /api/productos
// Solo administradores autenticados

router.post("/", verificarToken, verificarAdministrador, registrarProducto);

// PATCH /api/productos/:id
// Solo administradores autenticados

router.patch("/:id", verificarToken, verificarAdministrador, editarProducto);

// GET /api/productos/:id
router.get("/:id", obtenerProductoPorId);

export default router;
