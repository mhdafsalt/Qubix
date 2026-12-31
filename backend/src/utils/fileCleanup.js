import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import {
  deleteFromSupabase,
  extractSupabaseStoragePath,
  isSupabaseConfigured,
} from "../config/supabase.js";
import { Project } from "../models/Project.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOADS_DIR = process.env.VERCEL
  ? "/tmp/uploads"
  : path.resolve(__dirname, "../../uploads");

export function extractLocalUploadFilename(imageUrl) {
  if (!imageUrl || typeof imageUrl !== "string") return null;
  const match = imageUrl.match(/\/uploads\/([a-zA-Z0-9._-]+)$/);
  if (!match) return null;
  const filename = path.basename(match[1]);
  if (filename !== match[1] || filename.includes("..")) return null;
  return filename;
}

/**
 * Deletes uploaded images (Supabase Storage or local dev disk) only when no other
 * Project document references them. Never throws so project mutations stay safe.
 */
export async function safelyDeleteUnreferencedUploads(imageUrls, excludeProjectId = null) {
  const uniqueUrls = [
    ...new Set((imageUrls || []).filter((u) => typeof u === "string" && u.trim())),
  ];

  for (const imageUrl of uniqueUrls) {
    const supabasePath = extractSupabaseStoragePath(imageUrl);
    if (supabasePath) {
      if (!isSupabaseConfigured()) continue;

      const query = {
        $or: [{ coverImage: imageUrl }, { galleryImages: imageUrl }],
      };
      if (excludeProjectId) {
        query._id = { $ne: excludeProjectId };
      }

      const stillUsed = await Project.exists(query).catch(() => true);
      if (stillUsed) continue;

      await deleteFromSupabase(supabasePath);
      continue;
    }

    // Local filesystem cleanup only applies outside Vercel serverless
    if (process.env.VERCEL) continue;

    const filename = extractLocalUploadFilename(imageUrl);
    if (!filename) continue;

    const pattern = new RegExp(`/uploads/${filename.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`);
    const query = {
      $or: [{ coverImage: pattern }, { galleryImages: pattern }],
    };
    if (excludeProjectId) {
      query._id = { $ne: excludeProjectId };
    }

    const stillUsed = await Project.exists(query).catch(() => true);
    if (stillUsed) continue;

    const fullPath = path.join(UPLOADS_DIR, filename);
    if (!fullPath.startsWith(UPLOADS_DIR)) continue;

    try {
      await fs.unlink(fullPath);
    } catch (err) {
      if (err.code !== "ENOENT") {
        console.warn("[Upload Cleanup] Failed to remove file:", filename, err.message);
      }
    }
  }
}
