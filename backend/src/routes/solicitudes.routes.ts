import { Router } from "express";

import { verificarToken } from "../middlewares/auth.middleware.js";

import {
  verificarClienteActivo,
  verificarPersonalActivo,
} from "../middlewares/solicitudes.middleware.js";

import {
  crearSolicitudController,
  obtenerMisSolicitudesController,
  obtenerSolicitudPorIdController,
  obtenerTodasLasSolicitudesController,
  aceptarSolicitudController,
  rechazarSolicitudController,
  actualizarEstadoPreparacionController,
  solicitarCancelacionController,
  aprobarCancelacionController,
  rechazarCancelacionController,
  cobrarSolicitudController,
} from "../controllers/solicitudes.controller.js";

const router = Router();

router.post(
  "/",
  verificarToken,
  verificarClienteActivo,
  crearSolicitudController,
);

router.get(
  "/mis-pedidos",
  verificarToken,
  verificarClienteActivo,
  obtenerMisSolicitudesController,
);

router.get(
  "/admin/todas",
  verificarToken,
  verificarPersonalActivo,
  obtenerTodasLasSolicitudesController,
);

router.patch(
  "/admin/:id/aceptar",
  verificarToken,
  verificarPersonalActivo,
  aceptarSolicitudController,
);

router.patch(
  "/admin/:id/rechazar",
  verificarToken,
  verificarPersonalActivo,
  rechazarSolicitudController,
);

router.patch(
  "/admin/:id/aprobar-cancelacion",
  verificarToken,
  verificarPersonalActivo,
  aprobarCancelacionController,
);

router.patch(
  "/admin/:id/estado",
  verificarToken,
  verificarPersonalActivo,
  actualizarEstadoPreparacionController,
);

router.patch(
  "/:id/solicitar-cancelacion",
  verificarToken,
  verificarClienteActivo,
  solicitarCancelacionController,
);

router.get(
  "/:id",
  verificarToken,
  verificarClienteActivo,
  obtenerSolicitudPorIdController,
);

router.patch(
  "/admin/:id/rechazar-cancelacion",
  verificarToken,
  verificarPersonalActivo,
  rechazarCancelacionController,
);

router.post(
  "/admin/:id/cobrar",
  verificarToken,
  verificarPersonalActivo,
  cobrarSolicitudController,
);

export default router;
