import jwt from "jsonwebtoken";
import { Admin } from "../models/Admin.js";

export const AUTH_COOKIE_NAME = "qubix_token";

export function getCookieOptions() {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

export function signAuthToken(admin) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured.");
  }
  return jwt.sign(
    { sub: admin._id.toString(), role: admin.role },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

function extractToken(req) {
  const cookieToken = req.cookies?.[AUTH_COOKIE_NAME];
  if (cookieToken) return cookieToken;

  const authHeader = req.headers?.authorization || "";
  if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }

  return null;
}

export async function requireAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ message: "Authentication required." });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ message: "Server auth is not configured." });
    }

    const payload = jwt.verify(token, secret);
    const admin = await Admin.findById(payload.sub).select("_id name email role");
    if (!admin || admin.role !== "admin") {
      res.clearCookie(AUTH_COOKIE_NAME, { ...getCookieOptions(), maxAge: 0 });
      return res.status(401).json({ message: "Invalid or expired session." });
    }

    req.admin = admin;
    return next();
  } catch {
    res.clearCookie(AUTH_COOKIE_NAME, { ...getCookieOptions(), maxAge: 0 });
    return res.status(401).json({ message: "Invalid or expired session." });
  }
}
