import {
  buscarProductoFavorito,
  sincronizarFavoritosAutomaticos,
  listarFavoritosCliente,
  guardarFavoritoManual,
  desactivarFavorito,
} from "../repositories/favoritos.repository.js";

import type {
  RespuestaFavoritos,
} from "../types/favoritos.js";

// Cantidad mínima de pedidos entregados
// para agregar un favorito automáticamente.
export const MINIMO_PEDIDOS_FAVORITO = 3;

export class ErrorFavorito extends Error {
  constructor(
    public estado: number,
    mensaje: string,
  ) {
    super(mensaje);
    this.name = "ErrorFavorito";
  }
}

// Validar usuario autenticado.
function validarUsuario(idUsuario: number): void {
  if (
    !Number.isSafeInteger(idUsuario) ||
    idUsuario <= 0
  ) {
    throw new ErrorFavorito(
      401,
      "Debes iniciar sesión",
    );
  }
}

// Validar identificador del producto.
function validarProducto(idProducto: number): void {
  if (
    !Number.isSafeInteger(idProducto) ||
    idProducto <= 0 ||
    idProducto > 2147483647
  ) {
    throw new ErrorFavorito(
      400,
      "El identificador del producto no es válido",
    );
  }
}

// Consultar favoritos del usuario.
export async function obtenerFavoritos(
  idUsuario: number,
): Promise<RespuestaFavoritos> {
  validarUsuario(idUsuario);

  await sincronizarFavoritosAutomaticos(
    idUsuario,
    MINIMO_PEDIDOS_FAVORITO,
  );

  const favoritos =
    await listarFavoritosCliente(idUsuario);

  return {
    mensaje: "Favoritos obtenidos correctamente",
    total: favoritos.length,
    minimo_pedidos: MINIMO_PEDIDOS_FAVORITO,
    favoritos,
  };
}

// Agregar favorito manualmente.
export async function agregarFavorito(
  idUsuario: number,
  idProducto: number,
) {
  validarUsuario(idUsuario);
  validarProducto(idProducto);

  const producto =
    await buscarProductoFavorito(idProducto);

  if (!producto) {
    throw new ErrorFavorito(
      404,
      "El producto no existe",
    );
  }

  if (Number(producto.disponible) !== 1) {
    throw new ErrorFavorito(
      409,
      "El producto no está disponible",
    );
  }

  await guardarFavoritoManual(
    idUsuario,
    idProducto,
  );

  return {
    mensaje: "Producto agregado a favoritos",
    id_producto: idProducto,
    favorito: true,
  };
}

// Quitar favorito.
export async function eliminarFavorito(
  idUsuario: number,
  idProducto: number,
) {
  validarUsuario(idUsuario);
  validarProducto(idProducto);

  const producto =
    await buscarProductoFavorito(idProducto);

  if (!producto) {
    throw new ErrorFavorito(
      404,
      "El producto no existe",
    );
  }

  await desactivarFavorito(
    idUsuario,
    idProducto,
  );

  return {
    mensaje: "Producto eliminado de favoritos",
    id_producto: idProducto,
    favorito: false,
  };
}