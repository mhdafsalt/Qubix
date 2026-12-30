import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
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
 * Deletes local uploaded files only when no other Project document references them.
 */
export async function safelyDeleteUnreferencedUploads(imageUrls, excludeProjectId = null) {
  const uniqueFilenames = [
    ...new Set(
      (imageUrls || [])
        .map(extractLocalUploadFilename)
        .filter(Boolean)
    ),
  ];

  for (const filename of uniqueFilenames) {
    const pattern = new RegExp(`/uploads/${filename.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`);
    const query = {
      $or: [{ coverImage: pattern }, { galleryImages: pattern }],
    };
    if (excludeProjectId) {
      query._id = { $ne: excludeProjectId };
    }

    const stillUsed = await Project.exists(query);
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
