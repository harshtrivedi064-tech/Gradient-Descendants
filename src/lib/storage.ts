import { v2 as cloudinary } from "cloudinary";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";

const hasCloudinary =
  Boolean(process.env.CLOUDINARY_CLOUD_NAME) &&
  Boolean(process.env.CLOUDINARY_API_KEY) &&
  Boolean(process.env.CLOUDINARY_API_SECRET);

if (hasCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
};

const ALLOWED_EXTENSIONS = new Set(Object.keys(MIME_BY_EXT));

export async function saveUploadedFile(
  file: File,
  folder = "general"
): Promise<{ url: string; provider: "cloudinary" | "database-inline" | "local" }> {
  const originalExt = path.extname(file.name).toLowerCase() || ".bin";
  if (!ALLOWED_EXTENSIONS.has(originalExt)) {
    throw new Error(
      "Unsupported file type. Allowed: PNG, JPG, WEBP, GIF, SVG, PDF"
    );
  }

  const maxBytes = 8 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error("File exceeds maximum allowed size of 8 MB");
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  if (hasCloudinary) {
    const resourceType = originalExt === ".pdf" ? "raw" : "image";
    const result = await new Promise<{ secure_url: string }>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: `gradient-descendants/${folder}`,
            resource_type: resourceType,
          },
          (error, res) => {
            if (error || !res) {
              reject(error ?? new Error("Cloudinary upload failed"));
              return;
            }
            resolve(res);
          }
        );
        stream.end(buffer);
      }
    );
    return { url: result.secure_url, provider: "cloudinary" };
  }

  // For images without Cloudinary, encode as a portable data URI so uploads persist
  // inside PostgreSQL even on ephemeral containers like Render Free tier.
  if (originalExt !== ".pdf" && buffer.length <= 4 * 1024 * 1024) {
    const mime = MIME_BY_EXT[originalExt] || "image/png";
    const base64 = buffer.toString("base64");
    return {
      url: `data:${mime};base64,${base64}`,
      provider: "database-inline",
    };
  }

  const safeFolder = folder.replace(/[^a-z0-9_-]/gi, "") || "general";
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${originalExt}`;
  const targetDir = path.join(process.cwd(), "public", "uploads", safeFolder);
  await mkdir(targetDir, { recursive: true });
  await writeFile(path.join(targetDir, filename), buffer);

  return {
    url: `/api/uploads/${safeFolder}/${filename}`,
    provider: "local",
  };
}
