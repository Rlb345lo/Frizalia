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
import favoritosRoutes from "./routes/favoritos.routes.js";

const app = express();

const PORT = Number(process.env.PORT || 3000);

// Permitir solicitudes desde React y Flutter.
app.use(cors());

// Permitir recibir datos JSON.
app.use(express.json({ limit: "20kb" }));

// Ruta principal.
app.get("/", (_req, res) => {
  res.json({
    mensaje: "Bienvenido a la API de Frizalia 🍦",
    estado: "activo",
  });
});

// Productos.
app.use("/api/productos", productosRoutes);

// Autenticación.
app.use("/api/auth", authRoutes);

// Solicitudes.
app.use("/api/solicitudes", solicitudesRoutes);

// Dashboard.
app.use("/api/dashboard", dashboardRoutes);

// Categorías.
app.use("/api/categorias", categoriasRoutes);

// Movimientos de inventario.
app.use("/api/movimientos-inventario", movimientosInventarioRoutes);

// Caja.
app.use("/api/caja", cajaRoutes);

// Ventas.
app.use("/api/ventas", ventasRoutes);

// Reportes.
app.use("/api/reportes", reportesRoutes);

// Favoritos.
app.use("/api/favoritos", favoritosRoutes);

// Iniciar servidor.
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
