import multer from "multer";

export function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    console.error("[API Error]", err);
  } else {
    console.error("[API Error]", err.message);
  }

  // Multer upload errors
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ message: "Image exceeds maximum allowed size (4 MB)." });
    }
    if (err.code === "LIMIT_FILE_COUNT") {
      return res.status(400).json({ message: "Too many files uploaded at once (max 10)." });
    }
    if (err.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({
        message: "Unexpected upload field. Use 'image' for cover and 'images' for gallery.",
      });
    }
    return res.status(400).json({ message: err.message || "File upload failed." });
  }

  // Mongoose duplicate key (e.g., unique slug)
  if (err?.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    return res.status(409).json({
      message: `A record with that ${field} already exists.`,
      field,
    });
  }

  // Mongoose invalid ObjectId
  if (err?.name === "CastError") {
    return res.status(400).json({ message: "Invalid resource identifier." });
  }

  // Mongoose validation error
  if (err?.name === "ValidationError") {
    const errors = Object.values(err.errors || {}).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return res.status(400).json({
      message: errors[0]?.message || "Validation failed.",
      errors,
    });
  }

  const status = err.statusCode || err.status || 500;
  const message =
    status >= 500 && isProd && !err.code
      ? "An unexpected server error occurred."
      : err.message || "Request failed.";

  return res.status(status).json({ message });
}
