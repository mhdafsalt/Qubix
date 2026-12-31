import { createApp } from "../src/app.js";
import { connectDB } from "../src/config/db.js";

const app = createApp();

export default async function handler(req, res) {
  try {
    const pathname = (req.url || "/").split("?")[0];
    // Ensure MongoDB is connected on cold starts (skip root & CORS preflight)
    if (req.method !== "OPTIONS" && pathname !== "/" && pathname !== "") {
      await connectDB().catch((err) => {
        console.error("[Vercel Handler] DB connect error:", err.message);
      });
    }
    return app(req, res);
  } catch (err) {
    console.error("[Vercel Handler] Fatal error:", err.message);
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Server error occurred.",
      });
    }
    return undefined;
  }
}
