import { validationResult } from "express-validator";
import { Admin } from "../models/Admin.js";
import {
  AUTH_COOKIE_NAME,
  getCookieOptions,
  signAuthToken,
} from "../middleware/auth.js";

export async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: errors.array()[0].msg,
        errors: errors.array(),
      });
    }

    const { email, password } = req.body;
    const admin = await Admin.findOne({ email: email.toLowerCase() }).select(
      "+passwordHash"
    );

    if (!admin) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const valid = await admin.comparePassword(password);
    if (!valid) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = signAuthToken(admin);
    res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());

    return res.json({
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export function logout(_req, res) {
  res.clearCookie(AUTH_COOKIE_NAME, { ...getCookieOptions(), maxAge: 0 });
  return res.json({ message: "Logged out successfully." });
}

export function me(req, res) {
  return res.json({
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
    },
  });
}
