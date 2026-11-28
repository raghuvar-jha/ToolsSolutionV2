import "server-only";

import { readdir } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";

export const DESIGN_DIR = path.join(process.cwd(), "docs", "design");

export const isDev = process.env.NODE_ENV === "development";

const CONTENT_TYPES = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
} as const;

/** A bare file name inside docs/design: no slashes, no leading dot, image extension only. */
export const refNameSchema = z
  .string()
  .regex(/^[A-Za-z0-9][A-Za-z0-9._-]*\.(png|jpe?g|webp)$/i, "Not a reference image name");

export function contentTypeFor(file: string): string {
  const ext = path.extname(file).toLowerCase() as keyof typeof CONTENT_TYPES;
  return CONTENT_TYPES[ext] ?? "application/octet-stream";
}

/** Absolute path of a reference image, or null if the name is invalid or escapes DESIGN_DIR. */
export function resolveRef(file: string): string | null {
  const parsed = refNameSchema.safeParse(file);
  if (!parsed.success) return null;
  const full = path.resolve(DESIGN_DIR, parsed.data);
  return full.startsWith(DESIGN_DIR + path.sep) ? full : null;
}

export async function listRefs(): Promise<string[]> {
  try {
    const entries = await readdir(DESIGN_DIR, { withFileTypes: true });
    return entries
      .filter((e) => e.isFile() && refNameSchema.safeParse(e.name).success)
      .map((e) => e.name)
      .sort();
  } catch {
    return [];
  }
}
