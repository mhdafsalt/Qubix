import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { Admin } from "../models/Admin.js";

dotenv.config();

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  const name = (process.env.ADMIN_NAME || "QUBIX Admin").trim();

  if (!email || !password || password.length < 8) {
    console.error(
      "Set ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) in backend/.env before running seed:admin."
    );
    process.exit(1);
  }

  await connectDB();

  const existing = await Admin.findOne({ email });
  const passwordHash = await Admin.hashPassword(password);

  if (existing) {
    existing.name = name;
    existing.passwordHash = passwordHash;
    await existing.save();
    console.log(`[Seed] Updated existing admin account: ${email}`);
  } else {
    await Admin.create({ name, email, passwordHash, role: "admin" });
    console.log(`[Seed] Created initial admin account: ${email}`);
  }

  await mongoose.disconnect();
}

seedAdmin().catch((err) => {
  console.error("[Seed] Error:", err.message);
  process.exit(1);
});
