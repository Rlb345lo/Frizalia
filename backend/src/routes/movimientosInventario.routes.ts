import { Router } from "express";

import {
  obtenerMovimientosInventario,
  obtenerMovimientosPorProducto,
  registrarMovimiento,
  registrarReabastecimientoMultiple,
} from "../controllers/movimientosInventario.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";

import { verificarAdministrador } from "../middlewares/admin.middleware.js";

const router = Router();

// Todas las solicitudes requieren:
// 1. Un token JWT válido.
// 2. Permisos de administrador.

router.use(verificarToken, verificarAdministrador);

// GET /api/movimientos-inventario

router.get("/", obtenerMovimientosInventario);

// GET /api/movimientos-inventario/producto/:id

router.get("/producto/:id", obtenerMovimientosPorProducto);

// POST /api/movimientos-inventario/reabastecimiento-multiple
//
// Permite registrar entradas de stock para varios
// productos dentro de una única transacción MySQL.
//
// Si falla alguno de los productos, el servicio
// cancela todos los cambios.

router.post("/reabastecimiento-multiple", registrarReabastecimientoMultiple);

// POST /api/movimientos-inventario

router.post("/", registrarMovimiento);

export default router;
