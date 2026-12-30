import dotenv from "dotenv";
import { createApp } from "./app.js";
import { connectDB, disconnectDB } from "./config/db.js";

dotenv.config();

const PORT = Number(process.env.PORT || 5000);

async function start() {
  try {
    await connectDB();

    const app = createApp();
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

start();
