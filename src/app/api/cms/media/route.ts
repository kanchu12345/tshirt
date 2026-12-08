import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { requireAdminSession } from "@/lib/admin-auth";
import {
  isNonEmptyString,
  isSafeImageUrl,
  jsonError,
  jsonOk,
  parseJsonBody,
  sanitizeFilename,
} from "@/lib/api-helpers";
import {
  deleteMediaAsset,
  getMediaReferences,
  listMediaAssets,
  registerMediaAsset,
  UPLOADS_DIR,
  updateMediaAsset,
} from "@/lib/cms";

export const dynamic = "force-dynamic";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
  "image/svg+xml": "svg",
  "image/gif": "gif",
  "image/x-icon": "ico",
  "image/vnd.microsoft.icon": "ico",
};

const ALLOWED_EXTENSIONS = new Set(["png", "jpg", "jpeg", "webp", "svg", "gif", "ico"]);

export async function GET() {
  try {
    const items = await listMediaAssets();
    return jsonOk(items);
  } catch (error) {
    console.error("[GET /api/cms/media] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to load media library.", 500);
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const contentType = (request.headers.get("content-type") || "").toLowerCase();

  // Branch 1: Multipart FormData File Upload -> public/uploads/
  if (contentType.includes("multipart/form-data")) {
    try {
      const formData = await request.formData();
      const fileEntry = formData.get("file");
      const altEntry = formData.get("alt");
      const alt = typeof altEntry === "string" ? altEntry.trim() : "";

      if (!fileEntry || typeof fileEntry === "string") {
        return jsonError(
          "VALIDATION_ERROR",
          "A 'file' field is required in multipart/form-data.",
          400,
          [{ field: "file", message: "Image file is required." }]
        );
      }

      if (fileEntry.size <= 0) {
        return jsonError("VALIDATION_ERROR", "Uploaded file is empty.", 400);
      }
      if (fileEntry.size > MAX_UPLOAD_BYTES) {
        return jsonError(
          "PAYLOAD_TOO_LARGE",
          `File exceeds maximum size of ${MAX_UPLOAD_BYTES / (1024 * 1024)} MB.`,
          413
        );
      }

      const origExt = fileEntry.name.includes(".")
        ? fileEntry.name.split(".").pop()?.toLowerCase() || ""
        : "";
      const mimeExt = ALLOWED_MIME_TO_EXT[fileEntry.type.toLowerCase()] || "";

      if (!ALLOWED_EXTENSIONS.has(origExt) && !mimeExt) {
        return jsonError(
          "UNSUPPORTED_MEDIA_TYPE",
          "Only PNG, JPG, WebP, SVG, GIF, and ICO images are supported.",
          415
        );
      }

      const ext = mimeExt || origExt;
      const mimeType =
        fileEntry.type ||
        (ext === "svg"
          ? "image/svg+xml"
          : ext === "png"
          ? "image/png"
          : ext === "webp"
          ? "image/webp"
          : "image/jpeg");

      const safeBase = sanitizeFilename(fileEntry.name);
      const uniqueName = `${Date.now()}-${randomUUID().slice(0, 6)}-${safeBase}.${ext}`;
      await mkdir(UPLOADS_DIR, { recursive: true });
      const targetPath = path.resolve(UPLOADS_DIR, uniqueName);
      if (!targetPath.startsWith(path.resolve(UPLOADS_DIR) + path.sep)) {
        return jsonError("VALIDATION_ERROR", "Invalid upload filename.", 400);
      }

      const buffer = Buffer.from(await fileEntry.arrayBuffer());
      await writeFile(targetPath, buffer);

      const asset = await registerMediaAsset({
        url: `/api/uploads/${uniqueName}`,
        filename: uniqueName,
        sourceType: "upload",
        mimeType,
        sizeBytes: fileEntry.size,
        alt: alt || safeBase.replace(/-/g, " "),
      });

      return jsonOk(asset, 201);
    } catch (error) {
      console.error("[POST /api/cms/media upload] Failed:", error);
      return jsonError("INTERNAL_ERROR", "Failed to upload media file.", 500);
    }
  }

  // Branch 2: External Image URL Registration (JSON)
  const parsed = await parseJsonBody<{
    url?: string;
    alt?: string;
    filename?: string;
  }>(request);
  if (!parsed.ok) return parsed.response;

  const { url, alt, filename } = parsed.data;
  if (!isNonEmptyString(url) || !isSafeImageUrl(url)) {
    return jsonError(
      "VALIDATION_ERROR",
      "A valid http(s):// or root-relative / image URL is required.",
      400,
      [{ field: "url", message: "Invalid image URL." }]
    );
  }

  try {
    const cleanUrl = url.trim();
    const urlPath = cleanUrl.split("?")[0];
    const derivedName =
      filename?.trim() ||
      urlPath.split("/").filter(Boolean).pop() ||
      "external-image";
    const lower = urlPath.toLowerCase();
    const mimeType = lower.endsWith(".svg")
      ? "image/svg+xml"
      : lower.endsWith(".png")
      ? "image/png"
      : lower.endsWith(".webp")
      ? "image/webp"
      : lower.endsWith(".gif")
      ? "image/gif"
      : "image/jpeg";

    const asset = await registerMediaAsset({
      url: cleanUrl,
      filename: derivedName,
      sourceType: "external_url",
      mimeType,
      alt: alt?.trim() || derivedName,
    });
    return jsonOk(asset, 201);
  } catch (error) {
    console.error("[POST /api/cms/media url] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to register media URL.", 500);
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<{
    id?: string;
    alt?: string;
    filename?: string;
  }>(request);
  if (!parsed.ok) return parsed.response;

  const { id, alt, filename } = parsed.data;
  if (!isNonEmptyString(id)) {
    return jsonError("VALIDATION_ERROR", "Media asset id is required.", 400);
  }

  try {
    const updated = await updateMediaAsset(id.trim(), { alt, filename });
    if (!updated) {
      return jsonError("NOT_FOUND", `Media asset "${id}" not found.`, 404);
    }
    return jsonOk(updated);
  } catch (error) {
    console.error("[PUT /api/cms/media] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to update media asset.", 500);
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  let id = searchParams.get("id");
  const dryRun = searchParams.get("dryRun") === "true";

  if (!id) {
    const parsed = await parseJsonBody<{ id?: string }>(request).catch(() => null);
    if (parsed && parsed.ok) id = parsed.data.id || null;
  }

  if (!isNonEmptyString(id)) {
    return jsonError("VALIDATION_ERROR", "Media asset id is required.", 400);
  }

  try {
    if (dryRun) {
      const refs = await getMediaReferences(id.trim());
      if (!refs.asset) {
        return jsonError("NOT_FOUND", `Media asset "${id}" not found.`, 404);
      }
      return jsonOk({
        id: refs.asset.id,
        url: refs.asset.url,
        usedIn: refs.usedIn,
        canDelete: true,
      });
    }

    const result = await deleteMediaAsset(id.trim());
    if (!result) {
      return jsonError("NOT_FOUND", `Media asset "${id}" not found.`, 404);
    }
    return jsonOk({
      deleted: result.deleted,
      unlinkedCount: result.unlinkedLocations.length,
      unlinkedLocations: result.unlinkedLocations,
    });
  } catch (error) {
    console.error("[DELETE /api/cms/media] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to delete media asset.", 500);
  }
}
