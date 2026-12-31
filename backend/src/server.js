import dotenv from "dotenv";
import { createApp } from "./app.js";
import { connectDB, disconnectDB } from "./config/db.js";

dotenv.config();

const PORT = Number(process.env.PORT || 5000);
const app = createApp();

async function start() {
  try {
    await connectDB();

    const server = app.listen(PORT, () => {
      console.log(`[Server] QUBIX Backend listening on http://localhost:${PORT}`);
    });

    const shutdown = async (signal) => {
      console.log(`[Server] ${signal} received. Shutting down gracefully...`);
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (err) {
    console.error("[Server] Startup aborted:", err.message);
    process.exit(1);
  }
}

// Never bind a persistent port or call process.exit() inside Vercel Serverless
if (!process.env.VERCEL) {
  start();
}

export default async function handler(req, res) {
  try {
    const pathname = (req.url || "/").split("?")[0];
    if (pathname !== "/" && pathname !== "") {
      await connectDB().catch((err) => {
        console.error("[Serverless Handler] DB connect error:", err.message);
      });
    }
    return app(req, res);
  } catch (err) {
    console.error("[Serverless Handler] Fatal error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Server error occurred.",
    });
  }
}
