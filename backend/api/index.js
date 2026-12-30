import { createApp } from "../src/app.js";
import { connectDB } from "../src/config/db.js";

const app = createApp();

export default async function handler(req, res) {
  try {
    // Ensure MongoDB is connected on cold starts (cached across warm invocations)
    if (req.url && req.url !== "/") {
      await connectDB().catch((err) => {
        console.error("[Vercel Handler] DB connect error:", err.message);
      });
    }
    return app(req, res);
  } catch (err) {
    console.error("[Vercel Handler] Fatal error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Server error occurred.",
    });
  }
}
