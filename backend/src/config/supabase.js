import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";

const DEFAULT_BUCKET = "qubix-images";
const STORAGE_FOLDER = "projects";

const MIME_BY_EXT = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

let cachedClient = null;
let cachedSignature = null;

export function getSupabaseBucket() {
  return (process.env.SUPABASE_STORAGE_BUCKET || DEFAULT_BUCKET).trim() || DEFAULT_BUCKET;
}

function getCredentials() {
  return {
    url: (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, ""),
    serviceRoleKey: (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim(),
  };
}

export function getMissingSupabaseVars() {
  const creds = getCredentials();
  const missing = [];
  if (!creds.url) missing.push("SUPABASE_URL");
  if (!creds.serviceRoleKey) missing.push("SUPABASE_SERVICE_ROLE_KEY");
  return missing;
}

export function isSupabaseConfigured() {
  return getMissingSupabaseVars().length === 0;
}

export function createSupabaseConfigError() {
  const missing = getMissingSupabaseVars();
  const err = new Error(
    missing.length > 0
      ? `Supabase Storage is not configured. Missing: ${missing.join(", ")}.`
      : "Supabase Storage is not configured."
  );
  err.statusCode = 503;
  err.code = "SUPABASE_NOT_CONFIGURED";
  return err;
}

export function getSupabaseClient() {
  const creds = getCredentials();
  if (getMissingSupabaseVars().length > 0) {
    throw createSupabaseConfigError();
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(creds.url);
    if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
      throw new Error("Invalid protocol");
    }
  } catch {
    const err = new Error("SUPABASE_URL must be a valid https:// project URL.");
    err.statusCode = 503;
    err.code = "SUPABASE_INVALID_URL";
    throw err;
  }

  const nextSignature = `${creds.url}:${creds.serviceRoleKey.length}`;
  if (!cachedClient || cachedSignature !== nextSignature) {
    cachedClient = createClient(creds.url, creds.serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
    cachedSignature = nextSignature;
  }

  return cachedClient;
}

export async function uploadBufferToSupabase(buffer, detectedExt = "png") {
  const client = getSupabaseClient();
  const bucket = getSupabaseBucket();
  const safeExt = MIME_BY_EXT[detectedExt] ? detectedExt : "png";
  const contentType = MIME_BY_EXT[safeExt];
  const storagePath = `${STORAGE_FOLDER}/${Date.now()}-${crypto.randomUUID()}.${safeExt}`;

  const { error: uploadError } = await client.storage
    .from(bucket)
    .upload(storagePath, buffer, {
      contentType,
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data } = client.storage.from(bucket).getPublicUrl(storagePath);
  if (!data?.publicUrl) {
    const err = new Error("Supabase Storage did not return a public image URL.");
    err.statusCode = 502;
    throw err;
  }

  return {
    filename: storagePath,
    path: storagePath,
    url: data.publicUrl,
  };
}

/**
 * Extracts the bucket-relative storage path from a Supabase public object URL.
 * Only matches this app's configured bucket and STORAGE_FOLDER prefix.
 */
export function extractSupabaseStoragePath(imageUrl) {
  if (!imageUrl || typeof imageUrl !== "string") return null;

  let parsed;
  try {
    parsed = new URL(imageUrl);
  } catch {
    return null;
  }

  const configuredUrl = (process.env.SUPABASE_URL || "").trim();
  let configuredHost = "";
  if (configuredUrl) {
    try {
      configuredHost = new URL(configuredUrl).hostname;
    } catch {
      configuredHost = "";
    }
  }

  const isSupabaseHost =
    (configuredHost && parsed.hostname === configuredHost) ||
    parsed.hostname.endsWith(".supabase.co");
  if (!isSupabaseHost) return null;

  const bucket = getSupabaseBucket();
  const marker = `/storage/v1/object/public/${bucket}/`;
  const idx = parsed.pathname.indexOf(marker);
  if (idx === -1) return null;

  const objectPath = decodeURIComponent(parsed.pathname.slice(idx + marker.length));
  if (!objectPath || objectPath.includes("..")) return null;
  if (!objectPath.startsWith(`${STORAGE_FOLDER}/`)) return null;

  return objectPath;
}

export async function deleteFromSupabase(storagePath) {
  if (!storagePath || !isSupabaseConfigured()) return false;
  try {
    const client = getSupabaseClient();
    const bucket = getSupabaseBucket();
    const { error } = await client.storage.from(bucket).remove([storagePath]);
    if (error) {
      console.warn("[Supabase Cleanup] Failed to remove object:", storagePath, error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("[Supabase Cleanup] Exception removing object:", storagePath, err?.message || err);
    return false;
  }
}

export { DEFAULT_BUCKET, STORAGE_FOLDER };
