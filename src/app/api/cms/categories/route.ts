import { requireAdminSession } from "@/lib/admin-auth";
import { isNonEmptyString, jsonError, jsonOk, parseJsonBody } from "@/lib/api-helpers";
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from "@/lib/cms";
import type { CmsCategory } from "@/lib/cms-types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug") || undefined;
    const items = await listCategories(slug);
    return jsonOk(items);
  } catch (error) {
    console.error("[GET /api/cms/categories] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to load categories.", 500);
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<Partial<CmsCategory>>(request);
  if (!parsed.ok) return parsed.response;

  const body = parsed.data;
  if (!isNonEmptyString(body.name)) {
    return jsonError("VALIDATION_ERROR", "Category name is required.", 400, [
      { field: "name", message: "Category name is required." },
    ]);
  }

  try {
    const created = await createCategory({
      id: body.id,
      slug: body.slug || body.name,
      name: body.name.trim(),
      description: body.description?.trim() || "",
      imageUrl: body.imageUrl?.trim() || "",
      imageAlt: body.imageAlt?.trim() || body.name.trim(),
      subcategories: Array.isArray(body.subcategories) ? body.subcategories : [],
      displayOrder: typeof body.displayOrder === "number" ? body.displayOrder : 99,
      seoTitle: body.seoTitle?.trim(),
      seoDescription: body.seoDescription?.trim(),
      isVisible: body.isVisible ?? true,
    });
    return jsonOk(created, 201);
  } catch (error) {
    if ((error as Error & { code?: string }).code === "CONFLICT") {
      return jsonError("CONFLICT", (error as Error).message, 409);
    }
    console.error("[POST /api/cms/categories] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to create category.", 500);
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<Partial<CmsCategory>>(request);
  if (!parsed.ok) return parsed.response;

  const { id, ...patch } = parsed.data;
  if (!isNonEmptyString(id)) {
    return jsonError("VALIDATION_ERROR", "Category id is required.", 400, [
      { field: "id", message: "Category id is required." },
    ]);
  }

  try {
    const updated = await updateCategory(id.trim(), patch);
    if (!updated) {
      return jsonError("NOT_FOUND", `Category "${id}" not found.`, 404);
    }
    return jsonOk(updated);
  } catch (error) {
    if ((error as Error & { code?: string }).code === "CONFLICT") {
      return jsonError("CONFLICT", (error as Error).message, 409);
    }
    console.error("[PUT /api/cms/categories] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to update category.", 500);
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
    return jsonError("VALIDATION_ERROR", "Category id is required.", 400);
  }

  try {
    const removed = await deleteCategory(id.trim());
    if (!removed) {
      return jsonError("NOT_FOUND", `Category "${id}" not found.`, 404);
    }
    return jsonOk({ deleted: removed });
  } catch (error) {
    console.error("[DELETE /api/cms/categories] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to delete category.", 500);
  }
}
