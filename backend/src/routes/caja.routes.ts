import { Router } from "express";

import {
  obtenerCajaActual,
  obtenerHistorialCaja,
  obtenerResumenCaja,
  registrarAperturaCaja,
  registrarCierreCaja,
} from "../controllers/caja.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";

import { verificarAdministrador } from "../middlewares/admin.middleware.js";

const router = Router();

router.use(verificarToken);
router.use(verificarAdministrador);

router.get("/actual", obtenerCajaActual);

router.get("/historial", obtenerHistorialCaja);

router.post("/abrir", registrarAperturaCaja);

router.post("/:id/cerrar", registrarCierreCaja);

router.get("/:id/resumen", obtenerResumenCaja);

export default router;
