import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import {
  createSupabaseConfigError,
  getSupabaseBucket,
  isSupabaseConfigured,
  uploadBufferToSupabase,
} from "../config/supabase.js";
import { UPLOADS_DIR } from "../utils/fileCleanup.js";
import { detectImageTypeFromBuffer } from "../utils/imageSignature.js";

function isProductionOrVercel() {
  return Boolean(process.env.VERCEL) || process.env.NODE_ENV === "production";
}

function buildLocalPublicUrl(req, filename) {
  const configured = process.env.PUBLIC_API_URL;
  const base = configured
    ? configured.replace(/\/+$/, "")
    : `${req.protocol}://${req.get("host")}`;
  return `${base}/uploads/${filename}`;
}

function normalizeUploadError(err) {
  if (
    err?.code === "SUPABASE_NOT_CONFIGURED" ||
    err?.code === "SUPABASE_INVALID_URL"
  ) {
    return err;
  }

  const statusCode = Number(err?.statusCode || err?.status) || 0;
  const rawMessage = String(err?.message || "Image upload failed.");

  if (/bucket not found/i.test(rawMessage)) {
    const mapped = new Error(
      `Supabase Storage bucket '${getSupabaseBucket()}' was not found. Verify SUPABASE_STORAGE_BUCKET.`
    );
    mapped.statusCode = 502;
    return mapped;
  }

  if (
    statusCode === 401 ||
    statusCode === 403 ||
    /invalid api key|jwt|signature|row-level security|not authorized|permission/i.test(
      rawMessage
    )
  ) {
    const mapped = new Error(
      "Supabase Storage authentication failed. Verify SUPABASE_SERVICE_ROLE_KEY on the backend."
    );
    mapped.statusCode = 502;
    return mapped;
  }

  if (statusCode === 413 || /exceeded the maximum allowed size|payload too large/i.test(rawMessage)) {
    const mapped = new Error("Image exceeds the maximum allowed storage size.");
    mapped.statusCode = 400;
    return mapped;
  }

  if (statusCode === 415 || /mime type.*not supported/i.test(rawMessage)) {
    const mapped = new Error("Only JPEG, PNG, WebP, and GIF images are allowed.");
    mapped.statusCode = 400;
    return mapped;
  }

  if (statusCode === 400) {
    const mapped = new Error(rawMessage || "Storage rejected the uploaded image.");
    mapped.statusCode = 400;
    return mapped;
  }

  if (err?.statusCode) {
    return err;
  }

  const mapped = new Error("Failed to store uploaded image. Check server logs for details.");
  mapped.statusCode = 502;
  return mapped;
}

async function storeValidatedImage(req, file, detectedExt) {
  if (isSupabaseConfigured()) {
    return uploadBufferToSupabase(file.buffer, detectedExt);
  }

  if (isProductionOrVercel()) {
    throw createSupabaseConfigError();
  }

  // Local development fallback when Supabase credentials are not set
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  const ext = detectedExt === "jpg" ? ".jpg" : `.${detectedExt}`;
  const filename = `${Date.now()}-${crypto.randomUUID()}${ext}`;
  const fullPath = path.join(UPLOADS_DIR, filename);
  await fs.writeFile(fullPath, file.buffer);

  return {
    filename,
    url: buildLocalPublicUrl(req, filename),
  };
}

export async function uploadSingleImage(req, res, next) {
  try {
    if (!req.file || !req.file.buffer?.length) {
      return res.status(400).json({ message: "Please select an image to upload." });
    }

    const detected = detectImageTypeFromBuffer(req.file.buffer);
    if (!detected) {
      return res.status(400).json({
        message: "Uploaded file is not a valid JPEG, PNG, WebP, or GIF image.",
      });
    }

    const uploaded = await storeValidatedImage(req, req.file, detected);
    return res.status(201).json(uploaded);
  } catch (err) {
    console.error("[Upload Cover Error]", err?.message || err);
    return next(normalizeUploadError(err));
  }
}

export async function uploadMultipleImages(req, res, next) {
  try {
    const files = req.files || [];
    if (!files.length) {
      return res.status(400).json({ message: "Please select at least one image." });
    }

    // Fail fast if production/Vercel is missing Supabase credentials
    if (!isSupabaseConfigured() && isProductionOrVercel()) {
      throw createSupabaseConfigError();
    }

    const validEntries = [];
    const warnings = [];

    for (const file of files) {
      if (!file?.buffer?.length) {
        warnings.push(`${file?.originalname || "File"} was empty and skipped.`);
        continue;
      }
      const detected = detectImageTypeFromBuffer(file.buffer);
      if (!detected) {
        warnings.push(
          `${file.originalname || "File"} is not a valid JPEG, PNG, WebP, or GIF image.`
        );
        continue;
      }
      validEntries.push({ file, detected });
    }

    if (!validEntries.length) {
      return res.status(400).json({
        message:
          warnings[0] ||
          "No valid JPEG, PNG, WebP, or GIF images were found in the upload.",
      });
    }

    const results = await Promise.allSettled(
      validEntries.map(({ file, detected }) =>
        storeValidatedImage(req, file, detected)
      )
    );

    const uploadedFiles = [];
    let firstError = null;

    results.forEach((result, idx) => {
      const originalName = validEntries[idx].file.originalname || `Image ${idx + 1}`;
      if (result.status === "fulfilled") {
        uploadedFiles.push(result.value);
      } else {
        if (!firstError) firstError = result.reason;
        console.error(
          "[Upload Gallery Item Error]",
          originalName,
          result.reason?.message || result.reason
        );
        warnings.push(`Failed to upload ${originalName}.`);
      }
    });

    if (!uploadedFiles.length) {
      return next(normalizeUploadError(firstError));
    }

    const responseBody = { files: uploadedFiles };
    if (warnings.length > 0) {
      responseBody.warnings = warnings;
    }

    return res.status(201).json(responseBody);
  } catch (err) {
    console.error("[Upload Gallery Error]", err?.message || err);
    return next(normalizeUploadError(err));
  }
}
