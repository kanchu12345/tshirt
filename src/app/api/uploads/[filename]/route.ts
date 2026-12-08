import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api-helpers";
import { UPLOADS_DIR } from "@/lib/cms";

export const dynamic = "force-dynamic";

const EXT_TO_CONTENT_TYPE: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await context.params;
    const rawName = typeof filename === "string" ? filename : "";
    const safeName = path.basename(rawName);

    if (
      !safeName ||
      safeName !== rawName ||
      safeName === "." ||
      safeName === ".." ||
      safeName.includes("..") ||
      safeName.includes("/") ||
      safeName.includes("\\") ||
      safeName.includes("\0")
    ) {
      return jsonError("NOT_FOUND", "Uploaded file not found.", 404);
    }

    const uploadsRoot = path.resolve(UPLOADS_DIR);
    const filePath = path.resolve(uploadsRoot, safeName);
    if (!filePath.startsWith(uploadsRoot + path.sep)) {
      return jsonError("NOT_FOUND", "Uploaded file not found.", 404);
    }

    const ext = path.extname(safeName).toLowerCase();
    const contentType = EXT_TO_CONTENT_TYPE[ext];
    if (!contentType) {
      return jsonError("NOT_FOUND", "Uploaded file not found.", 404);
    }

    const fileBuffer = await readFile(filePath);
    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(fileBuffer.byteLength),
        "Cache-Control": "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    const code = (error as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT" || code === "EISDIR") {
      return jsonError("NOT_FOUND", "Uploaded file not found.", 404);
    }
    console.error("[GET /api/uploads/[filename]] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to read uploaded file.", 500);
  }
}
