import { Router } from "express";

import {
  verificarToken,
} from "../middlewares/auth.middleware.js";

import {
  verificarClienteActivo,
} from "../middlewares/solicitudes.middleware.js";

import {
  obtenerFavoritosController,
  agregarFavoritoController,
  eliminarFavoritoController,
} from "../controllers/favoritos.controller.js";

const router = Router();

// Todas las rutas requieren una cuenta
// de cliente activa y un token válido.
router.use(
  verificarToken,
  verificarClienteActivo,
);

// Consultar favoritos.
router.get(
  "/",
  obtenerFavoritosController,
);

// Agregar favorito.
router.post(
  "/:idProducto",
  agregarFavoritoController,
);

// Eliminar favorito.
router.delete(
  "/:idProducto",
  eliminarFavoritoController,
);

export default router;