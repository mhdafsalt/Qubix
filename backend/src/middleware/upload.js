import path from "path";
import multer from "multer";

// 4 MB per file keeps multipart requests safely inside Vercel Serverless's 4.5 MB body limit.
// (The Supabase `qubix-images` bucket itself allows up to 5 MB.)
export const MAX_IMAGE_SIZE_BYTES = 4 * 1024 * 1024;
export const MAX_GALLERY_FILES = 10;

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

/**
 * Use memoryStorage so uploads never depend on Vercel's ephemeral/read-only filesystem.
 * Buffers are validated via magic bytes before uploading to Supabase Storage.
 */
const storage = multer.memoryStorage();

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || "").toLowerCase();
  const mime = (file.mimetype || "").toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(mime)) {
    const error = new Error("Only JPEG, PNG, WebP, and GIF images are allowed.");
    error.statusCode = 400;
    return cb(error, false);
  }
  return cb(null, true);
}

export const imageUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_IMAGE_SIZE_BYTES,
    files: MAX_GALLERY_FILES,
  },
});
