export type MetodoPagoVenta = "EFECTIVO" | "TARJETA";

export interface ProductoCarritoVenta {
  id_producto: number;
  cantidad: number;
}

export interface NuevaVenta {
  productos: ProductoCarritoVenta[];
  metodo_pago: "EFECTIVO";
  monto_recibido: number;
}

export interface Venta {
  id_venta: number;
  id_caja: number;
  id_usuario: number;
  id_solicitud: number | null;
  folio: string;
  total: string;
  metodo_pago: MetodoPagoVenta;
  monto_recibido: string | null;
  cambio: string | null;
  fecha_venta: string;
}

export interface DetalleVenta {
  id_detalle_venta: number;
  id_venta: number;
  id_producto: number;
  cantidad: number;
  precio_unitario: string;
  subtotal: string;
}

export interface DetalleVentaProducto
  extends DetalleVenta {
  producto: string;
  presentacion: string | null;
}

export interface ResultadoRegistroVenta {
  mensaje: string;
  venta: Venta;
  detalles: DetalleVentaProducto[];
}

export interface VentaConDetalles {
  venta: Venta;
  detalles: DetalleVentaProducto[];
}

export interface HistorialVentas {
  ventas: Venta[];
  total: number;
}
