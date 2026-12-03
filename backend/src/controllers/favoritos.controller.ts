import type { Response } from "express";

import type {
  RequestAutenticada,
} from "../middlewares/auth.middleware.js";

import {
  ErrorFavorito,
  obtenerFavoritos,
  agregarFavorito,
  eliminarFavorito,
} from "../services/favoritos.service.js";

// Manejo de errores del módulo.
function manejarError(
  error: unknown,
  res: Response,
): void {
  if (error instanceof ErrorFavorito) {
    res.status(error.estado).json({
      mensaje: error.message,
    });

    return;
  }

  console.error("Error en favoritos:", error);

  res.status(500).json({
    mensaje: "Error interno al gestionar favoritos",
  });
}

// GET /api/favoritos
export async function obtenerFavoritosController(
  req: RequestAutenticada,
  res: Response,
): Promise<void> {
  try {
    const idUsuario = req.idUsuario ?? 0;

    const resultado =
      await obtenerFavoritos(idUsuario);

    res.status(200).json(resultado);
  } catch (error) {
    manejarError(error, res);
  }
}

// POST /api/favoritos/:idProducto
export async function agregarFavoritoController(
  req: RequestAutenticada,
  res: Response,
): Promise<void> {
  try {
    const idUsuario = req.idUsuario ?? 0;

    const idProducto = Number(
      req.params.idProducto,
    );

    const resultado = await agregarFavorito(
      idUsuario,
      idProducto,
    );

    res.status(200).json(resultado);
  } catch (error) {
    manejarError(error, res);
  }
}

// DELETE /api/favoritos/:idProducto
export async function eliminarFavoritoController(
  req: RequestAutenticada,
  res: Response,
): Promise<void> {
  try {
    const idUsuario = req.idUsuario ?? 0;

    const idProducto = Number(
      req.params.idProducto,
    );

    const resultado = await eliminarFavorito(
      idUsuario,
      idProducto,
    );

    res.status(200).json(resultado);
  } catch (error) {
    manejarError(error, res);
  }
}