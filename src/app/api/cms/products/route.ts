import { requireAdminSession } from "@/lib/admin-auth";
import { isNonEmptyString, jsonError, jsonOk, parseJsonBody } from "@/lib/api-helpers";
import {
  createProduct,
  deleteProduct,
  listProducts,
  updateProduct,
} from "@/lib/cms";
import type { CmsProduct } from "@/lib/cms-types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || undefined;
    const slug = searchParams.get("slug") || undefined;
    const q = searchParams.get("q") || undefined;
    const featured = searchParams.get("featured") === "true";
    const includeHidden = searchParams.get("includeHidden") === "true";

    const items = await listProducts({
      category,
      slug,
      q,
      featured,
      includeHidden,
    });
    return jsonOk(items);
  } catch (error) {
    console.error("[GET /api/cms/products] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to load products.", 500);
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<Partial<CmsProduct>>(request);
  if (!parsed.ok) return parsed.response;

  const body = parsed.data;
  if (!isNonEmptyString(body.title)) {
    return jsonError("VALIDATION_ERROR", "Product title is required.", 400, [
      { field: "title", message: "Product title is required." },
    ]);
  }
  if (!isNonEmptyString(body.categorySlug)) {
    return jsonError("VALIDATION_ERROR", "categorySlug is required.", 400, [
      { field: "categorySlug", message: "categorySlug is required." },
    ]);
  }

  try {
    const created = await createProduct({
      id: body.id,
      slug: body.slug || body.title,
      sku: body.sku?.trim(),
      title: body.title.trim(),
      categorySlug: body.categorySlug.trim(),
      shortDescription: body.shortDescription?.trim() || "",
      description: body.description?.trim() || body.shortDescription?.trim() || "",
      fabric: body.fabric?.trim() || "100% Combed Cotton",
      gsm: body.gsm?.trim() || "180 GSM",
      fit: body.fit?.trim(),
      moq: typeof body.moq === "number" ? body.moq : 15,
      startingPriceLkr:
        typeof body.startingPriceLkr === "number" ? body.startingPriceLkr : 0,
      compareAtPriceLkr: body.compareAtPriceLkr ?? null,
      badge: body.badge ?? null,
      printMethods: Array.isArray(body.printMethods) ? body.printMethods : [],
      colors: Array.isArray(body.colors) ? body.colors : [],
      sizes: Array.isArray(body.sizes) ? body.sizes : ["XS", "S", "M", "L", "XL", "XXL"],
      imageUrl: body.imageUrl?.trim() || "",
      imageAlt: body.imageAlt?.trim() || body.title.trim(),
      galleryImages: Array.isArray(body.galleryImages) ? body.galleryImages : [],
      featured: Boolean(body.featured),
      isVisible: body.isVisible ?? true,
      seoTitle: body.seoTitle?.trim(),
      seoDescription: body.seoDescription?.trim(),
    });
    return jsonOk(created, 201);
  } catch (error) {
    if ((error as Error & { code?: string }).code === "CONFLICT") {
      return jsonError("CONFLICT", (error as Error).message, 409);
    }
    console.error("[POST /api/cms/products] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to create product.", 500);
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<Partial<CmsProduct>>(request);
  if (!parsed.ok) return parsed.response;

  const { id, ...patch } = parsed.data;
  if (!isNonEmptyString(id)) {
    return jsonError("VALIDATION_ERROR", "Product id is required.", 400, [
      { field: "id", message: "Product id is required." },
    ]);
  }

  try {
    const updated = await updateProduct(id.trim(), patch);
    if (!updated) {
      return jsonError("NOT_FOUND", `Product "${id}" not found.`, 404);
    }
    return jsonOk(updated);
  } catch (error) {
    if ((error as Error & { code?: string }).code === "CONFLICT") {
      return jsonError("CONFLICT", (error as Error).message, 409);
    }
    console.error("[PUT /api/cms/products] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to update product.", 500);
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
    return jsonError("VALIDATION_ERROR", "Product id is required.", 400);
  }

  try {
    const removed = await deleteProduct(id.trim());
    if (!removed) {
      return jsonError("NOT_FOUND", `Product "${id}" not found.`, 404);
    }
    return jsonOk({ deleted: removed });
  } catch (error) {
    console.error("[DELETE /api/cms/products] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to delete product.", 500);
  }
}
