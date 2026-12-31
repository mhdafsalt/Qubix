import fs from "fs/promises";

/**
 * Validates actual image magic bytes from a Buffer (JPG, PNG, WebP, GIF).
 * Never trusts filename extensions or MIME headers alone.
 */
export function detectImageTypeFromBuffer(buffer) {
  if (!buffer || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "png";
  }

  // WebP: RIFF....WEBP
  if (
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "webp";
  }

  // GIF: GIF87a or GIF89a
  const header6 = buffer.toString("ascii", 0, 6);
  if (header6 === "GIF87a" || header6 === "GIF89a") {
    return "gif";
  }

  return null;
}

/**
 * Validates actual file content magic bytes from a disk path (kept for local scripts/tools).
 */
export async function detectImageType(filePath) {
  let handle;
  try {
    handle = await fs.open(filePath, "r");
    const buffer = Buffer.alloc(12);
    const { bytesRead } = await handle.read(buffer, 0, 12, 0);
    if (bytesRead < 12) return null;
    return detectImageTypeFromBuffer(buffer);
  } finally {
    await handle?.close();
  }
}
