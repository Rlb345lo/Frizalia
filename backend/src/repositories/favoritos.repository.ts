import type { RowDataPacket } from "mysql2";

import { pool } from "../config/database.js";

import type { Favorito } from "../types/favoritos.js";

type FavoritoRow = Favorito & RowDataPacket;

// Consultar si existe un producto.
interface ProductoFavoritoRow extends RowDataPacket {
  id_producto: number;
  disponible: number;
}

export async function buscarProductoFavorito(
  idProducto: number,
): Promise<ProductoFavoritoRow | null> {
  const [filas] = await pool.execute<ProductoFavoritoRow[]>(
    `
      SELECT id_producto, disponible
      FROM productos
      WHERE id_producto = ?
      LIMIT 1
    `,
    [idProducto],
  );

  return filas[0] ?? null;
}

// Generar favoritos automáticos a partir
// del historial de pedidos entregados.
export async function sincronizarFavoritosAutomaticos(
  idUsuario: number,
  minimoPedidos: number,
): Promise<void> {
  await pool.execute(
    `
      INSERT INTO favoritos (
        id_usuario,
        id_producto,
        origen,
        activo
      )
      SELECT
        s.id_usuario,
        ds.id_producto,
        'AUTOMATICO',
        1
      FROM solicitudes AS s

      INNER JOIN detalle_solicitud AS ds
        ON ds.id_solicitud = s.id_solicitud

      INNER JOIN productos AS p
        ON p.id_producto = ds.id_producto

      WHERE s.id_usuario = ?
        AND s.estado = 'ENTREGADA'
        AND p.disponible = 1

      GROUP BY
        s.id_usuario,
        ds.id_producto

      HAVING COUNT(DISTINCT s.id_solicitud) >= ?

      ON DUPLICATE KEY UPDATE
        id_favorito = favoritos.id_favorito
    `,
    [idUsuario, minimoPedidos],
  );
}

// Obtener los favoritos activos del cliente.
export async function listarFavoritosCliente(
  idUsuario: number,
): Promise<Favorito[]> {
  const [filas] = await pool.execute<FavoritoRow[]>(
    `
      SELECT
        f.id_favorito,
        f.id_usuario,
        f.id_producto,
        f.origen,
        f.activo,
        f.fecha_creacion,
        f.fecha_actualizacion,

        p.nombre,
        p.presentacion,
        p.descripcion,
        p.id_categoria,
        p.precio,
        p.stock,
        p.imagen_url,
        p.disponible,

        c.nombre AS categoria,

        COALESCE(
          historial.frecuencia_pedidos,
          0
        ) AS frecuencia_pedidos

      FROM favoritos AS f

      INNER JOIN productos AS p
        ON p.id_producto = f.id_producto

      INNER JOIN categorias AS c
        ON c.id_categoria = p.id_categoria

      LEFT JOIN (
        SELECT
          ds.id_producto,
          COUNT(
            DISTINCT s.id_solicitud
          ) AS frecuencia_pedidos

        FROM solicitudes AS s

        INNER JOIN detalle_solicitud AS ds
          ON ds.id_solicitud = s.id_solicitud

        WHERE s.id_usuario = ?
          AND s.estado = 'ENTREGADA'

        GROUP BY ds.id_producto
      ) AS historial
        ON historial.id_producto = f.id_producto

      WHERE f.id_usuario = ?
        AND f.activo = 1

      ORDER BY
        frecuencia_pedidos DESC,
        f.fecha_creacion DESC,
        f.id_favorito DESC
    `,
    [idUsuario, idUsuario],
  );

  return filas.map((fila) => ({
    ...fila,
    frecuencia_pedidos: Number(
      fila.frecuencia_pedidos,
    ),
  }));
}

// Agregar o reactivar un favorito manualmente.
export async function guardarFavoritoManual(
  idUsuario: number,
  idProducto: number,
): Promise<void> {
  await pool.execute(
    `
      INSERT INTO favoritos (
        id_usuario,
        id_producto,
        origen,
        activo
      )
      VALUES (?, ?, 'MANUAL', 1)

      ON DUPLICATE KEY UPDATE
        origen = 'MANUAL',
        activo = 1
    `,
    [idUsuario, idProducto],
  );
}

// Desactivar un favorito sin eliminar el registro.
// Esto evita que vuelva a agregarse automáticamente.
export async function desactivarFavorito(
  idUsuario: number,
  idProducto: number,
): Promise<void> {
  await pool.execute(
    `
      INSERT INTO favoritos (
        id_usuario,
        id_producto,
        origen,
        activo
      )
      VALUES (?, ?, 'MANUAL', 0)

      ON DUPLICATE KEY UPDATE
        activo = 0
    `,
    [idUsuario, idProducto],
  );
}