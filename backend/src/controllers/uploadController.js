import fs from "fs/promises";
import { detectImageType } from "../utils/imageSignature.js";

function buildPublicUrl(req, filename) {
  const configured = process.env.PUBLIC_API_URL;
  const base = configured
    ? configured.replace(/\/+$/, "")
    : `${req.protocol}://${req.get("host")}`;
  return `${base}/uploads/${filename}`;
}

export async function uploadSingleImage(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please select an image to upload." });
    }

    const detected = await detectImageType(req.file.path);
    if (!detected) {
      await fs.unlink(req.file.path).catch(() => {});
      return res.status(400).json({
        message: "Uploaded file is not a valid JPG, PNG, or WebP image.",
      });
    }

    return res.status(201).json({
      filename: req.file.filename,
      url: buildPublicUrl(req, req.file.filename),
    });
  } catch (err) {
    if (req.file?.path) {
      await fs.unlink(req.file.path).catch(() => {});
    }
    return next(err);
  }
}

export async function uploadMultipleImages(req, res, next) {
  try {
    const files = req.files || [];
    if (!files.length) {
      return res.status(400).json({ message: "Please select at least one image." });
    }

    const validFiles = [];
    for (const file of files) {
      const detected = await detectImageType(file.path);
      if (!detected) {
        await fs.unlink(file.path).catch(() => {});
        continue;
      }
      validFiles.push({
        filename: file.filename,
        url: buildPublicUrl(req, file.filename),
      });
    }

    if (!validFiles.length) {
      return res.status(400).json({
        message: "No valid JPG, PNG, or WebP images were found in the upload.",
      });
    }

    return res.status(201).json({ files: validFiles });
  } catch (err) {
    for (const file of req.files || []) {
      await fs.unlink(file.path).catch(() => {});
    }
    return next(err);
  }
}
