import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

export const STORAGE_DIR = path.resolve(process.env.STORAGE_DIR ?? "./storage");

const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};
const MAX_BYTES = 5 * 1024 * 1024;

export const CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  pdf: "application/pdf",
};

// Prescriptions live outside /public and are only served to the admin.
// On a serverless host, swap this for S3 / Cloudflare R2.
export async function savePrescription(
  file: File,
): Promise<{ name: string } | { error: string }> {
  const ext = TYPES[file.type];
  if (!ext) return { error: "Prescription must be a JPG, PNG, WebP or PDF file." };
  if (file.size > MAX_BYTES) return { error: "Prescription file must be under 5 MB." };
  const dir = path.join(STORAGE_DIR, "prescriptions");
  await mkdir(dir, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return { name };
}
