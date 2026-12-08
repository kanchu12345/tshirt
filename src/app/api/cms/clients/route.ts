import { requireAdminSession } from "@/lib/admin-auth";
import { isNonEmptyString, jsonError, jsonOk, parseJsonBody } from "@/lib/api-helpers";
import {
  createClientLogo,
  deleteClientLogo,
  listClientLogos,
  updateClientLogo,
} from "@/lib/cms";
import type { CmsClientLogo } from "@/lib/cms-types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = await listClientLogos();
    return jsonOk(items);
  } catch (error) {
    console.error("[GET /api/cms/clients] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to load client logos.", 500);
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<Partial<CmsClientLogo>>(request);
  if (!parsed.ok) return parsed.response;

  const body = parsed.data;
  if (!isNonEmptyString(body.name) || !isNonEmptyString(body.imageUrl)) {
    return jsonError("VALIDATION_ERROR", "name and imageUrl are required.", 400, [
      ...(!isNonEmptyString(body.name)
        ? [{ field: "name", message: "Client name is required." }]
        : []),
      ...(!isNonEmptyString(body.imageUrl)
        ? [{ field: "imageUrl", message: "Client logo imageUrl is required." }]
        : []),
    ]);
  }

  try {
    const created = await createClientLogo({
      id: body.id,
      name: body.name.trim(),
      industry: body.industry?.trim() || "",
      imageUrl: body.imageUrl.trim(),
      alt: body.alt?.trim() || body.name.trim(),
      href: body.href?.trim(),
      displayOrder: body.displayOrder,
    });
    return jsonOk(created, 201);
  } catch (error) {
    console.error("[POST /api/cms/clients] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to create client logo.", 500);
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<Partial<CmsClientLogo>>(request);
  if (!parsed.ok) return parsed.response;

  const { id, ...patch } = parsed.data;
  if (!isNonEmptyString(id)) {
    return jsonError("VALIDATION_ERROR", "Client logo id is required.", 400);
  }

  try {
    const updated = await updateClientLogo(id.trim(), patch);
    if (!updated) {
      return jsonError("NOT_FOUND", `Client logo "${id}" not found.`, 404);
    }
    return jsonOk(updated);
  } catch (error) {
    console.error("[PUT /api/cms/clients] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to update client logo.", 500);
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  let id = searchParams.get("id");
  if (!id) {
    const parsed = await parseJsonBody<{ id?: string }>(request).catch(() => null);
    if (parsed && parsed.ok) id = parsed.data.id || null;
  }

  if (!isNonEmptyString(id)) {
    return jsonError("VALIDATION_ERROR", "Client logo id is required.", 400);
  }

  try {
    const removed = await deleteClientLogo(id.trim());
    if (!removed) {
      return jsonError("NOT_FOUND", `Client logo "${id}" not found.`, 404);
    }
    return jsonOk({ deleted: removed });
  } catch (error) {
    console.error("[DELETE /api/cms/clients] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to delete client logo.", 500);
  }
}
