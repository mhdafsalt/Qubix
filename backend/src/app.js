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

  const DEFAULT_PROD_FRONTEND_ORIGINS = [
    "https://qubix.afsalt.in",
    "https://qubixin.vercel.app",
  ];
  const isProd = process.env.NODE_ENV === "production";

  const envOrigins = (process.env.FRONTEND_URL || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  const allowedOrigins = Array.from(
    new Set([
      ...envOrigins,
      ...DEFAULT_PROD_FRONTEND_ORIGINS,
      ...(isProd ? [] : ["http://localhost:3000"]),
    ])
  );

  const corsOptions = {
    origin(origin, callback) {
      // Allow server-to-server or curl calls without Origin header
      if (!origin) return callback(null, true);
      const normalizedOrigin = origin.trim().replace(/\/+$/, "");
      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }
      const err = new Error("CORS origin not allowed.");
      err.statusCode = 403;
      return callback(err);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 204,
  };

  app.use(cors(corsOptions));
  app.options("*", cors(corsOptions));

  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true, limit: "2mb" }));
  app.use(cookieParser());

  // Serve local uploaded images in development/non-Vercel persistent disk setups
  if (!process.env.VERCEL) {
    app.use(
      "/uploads",
      express.static(UPLOADS_DIR, {
        dotfiles: "ignore",
        maxAge: "7d",
      })
    );
  }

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
