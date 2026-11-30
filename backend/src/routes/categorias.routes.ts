import { Router } from "express";

import {
  obtenerCategorias,
  obtenerCategoriasActivas,
} from "../controllers/categorias.controller.js";

const router = Router();

// GET /api/categorias
router.get("/", obtenerCategorias);

// GET /api/categorias/activas
router.get("/activas", obtenerCategoriasActivas);

export default router;
