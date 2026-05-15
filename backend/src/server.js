import cors from "cors";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import apiRoutes from "./routes/api.js";

const app = express();
const port = process.env.PORT || 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, "../..");
const indexFile = path.join(frontendRoot, "index.html");

// Middlewares
app.use(cors());
app.use((_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});
app.use(express.json());

// Health check
app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "aerodomingo-backend",
  });
});

// Rutas API
app.use("/api", apiRoutes);

// Archivos estaticos del frontend
app.use(express.static(frontendRoot, { index: false, etag: false, maxAge: 0 }));

// En desarrollo local, la raiz y cualquier ruta no API deben renderizar el HTML.
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api")) {
    return next();
  }

  return res.sendFile(indexFile);
});

// Manejo de rutas API inexistentes
app.use("/api", (_req, res) => {
  res.status(404).json({
    error: "Ruta no encontrada",
  });
});

// Manejo de errores
app.use((error, _req, res, _next) => {
  console.error(error);

  res.status(500).json({
    error: error.message || "Error interno del servidor",
  });
});

// Iniciar servidor
app.listen(port, () => {
  console.log(`Aerodomingo disponible en http://localhost:${port}`);
  console.log(`HTML: http://localhost:${port}/`);
  console.log(`API: http://localhost:${port}/api`);
});
