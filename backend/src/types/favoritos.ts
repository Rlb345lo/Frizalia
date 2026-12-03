export type OrigenFavorito = "MANUAL" | "AUTOMATICO";

export interface Favorito {
  id_favorito: number;
  id_usuario: number;
  id_producto: number;

  nombre: string;
  presentacion: string | null;
  descripcion: string | null;
  categoria: string;
  id_categoria: number;

  precio: string;
  stock: number;
  imagen_url: string | null;
  disponible: number;

  origen: OrigenFavorito;
  activo: number;
  frecuencia_pedidos: number;

  fecha_creacion: Date;
  fecha_actualizacion: Date;
}

export interface RespuestaFavoritos {
  mensaje: string;
  total: number;
  minimo_pedidos: number;
  favoritos: Favorito[];
}