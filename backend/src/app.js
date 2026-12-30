import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { getDatabaseState } from "./config/db.js";
import { UPLOADS_DIR } from "./utils/fileCleanup.js";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    })
  );

  const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        // Allow server-to-server or curl calls without Origin header
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error("CORS origin not allowed."));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true, limit: "2mb" }));
  app.use(cookieParser());

  // Serve uploaded project images statically in development/persistent disk setups
  app.use(
    "/uploads",
    express.static(UPLOADS_DIR, {
      dotfiles: "ignore",
      maxAge: "7d",
    })
  );

  app.get("/", (_req, res) => {
    res.json({
      success: true,
      message: "QUBIX Backend API is running",
      health: "/api/health",
    });
  });

  app.get("/api/health", (_req, res) => {
    const dbState = getDatabaseState();
    const isHealthy = dbState === "connected";
    return res.status(isHealthy ? 200 : 503).json({
      success: isHealthy,
      message: isHealthy
        ? "QUBIX Backend is running"
        : "QUBIX Backend is running, but database is unavailable",
      database: dbState,
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/projects", projectRoutes);
  app.use("/api/contact", contactRoutes);
  app.use("/api/admin", adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
