import express from "express";
import cors from "cors";
import "dotenv/config";

import { verificarConexion } from "./config/database.js";

import productosRoutes from "./routes/productos.routes.js";
import authRoutes from "./routes/auth.routes.js";
import solicitudesRoutes from "./routes/solicitudes.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import categoriasRoutes from "./routes/categorias.routes.js";
import movimientosInventarioRoutes from "./routes/movimientosInventario.routes.js";
import cajaRoutes from "./routes/caja.routes.js";
import ventasRoutes from "./routes/ventas.routes.js";
import reportesRoutes from "./routes/reportes.routes.js";

const app = express();
const PORT = Number(process.env.PORT || 3000);

// Permitir solicitudes desde React y Flutter
app.use(cors());

// Permitir recibir datos en formato JSON
app.use(express.json({ limit: "20kb" }));

app.get("/", (_req, res) => {
  res.json({
    mensaje: "Bienvenido a la API de Frizalia 🍦",
    estado: "activo",
  });
});

app.use("/api/productos", productosRoutes);

app.use("/api/auth", authRoutes);

app.use("/api/solicitudes", solicitudesRoutes);

// El router del Dashboard ya contiene
// sus middlewares de autenticacion.

app.use("/api/dashboard", dashboardRoutes);

app.use("/api/categorias", categoriasRoutes);

// Permite:
// GET  /api/movimientos-inventario
// GET  /api/movimientos-inventario/producto/:id
// POST /api/movimientos-inventario

app.use("/api/movimientos-inventario", movimientosInventarioRoutes);

// Permite:
// GET  /api/caja/actual
// GET  /api/caja/historial
// POST /api/caja/abrir
// POST /api/caja/:id/cerrar
// GET  /api/caja/:id/resumen

app.use("/api/caja", cajaRoutes);

// POST /api/ventas
// GET  /api/ventas
// GET  /api/ventas/:id

// Todas las rutas de Ventas requieren
// un token JWT valido.

app.use("/api/ventas", ventasRoutes);

app.use("/api/reportes", reportesRoutes);

async function iniciarServidor(): Promise<void> {
  try {

    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      throw new Error("JWT_SECRET no esta configurado correctamente en .env");
    }

    await verificarConexion();

    app.listen(PORT, () => {
      console.log(`Servidor Frizalia: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("No se pudo iniciar el servidor:", error);

    process.exit(1);
  }
}

void iniciarServidor();
