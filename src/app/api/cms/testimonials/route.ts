import { requireAdminSession } from "@/lib/admin-auth";
import { isNonEmptyString, jsonError, jsonOk, parseJsonBody } from "@/lib/api-helpers";
import {
  createTestimonial,
  deleteTestimonial,
  listTestimonials,
  updateTestimonial,
} from "@/lib/cms";
import type { CmsTestimonial } from "@/lib/cms-types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const featuredOnly = searchParams.get("featured") === "true";
    const items = await listTestimonials(featuredOnly);
    return jsonOk(items);
  } catch (error) {
    console.error("[GET /api/cms/testimonials] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to load testimonials.", 500);
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<Partial<CmsTestimonial>>(request);
  if (!parsed.ok) return parsed.response;

  const body = parsed.data;
  if (!isNonEmptyString(body.authorName) || !isNonEmptyString(body.quote)) {
    return jsonError(
      "VALIDATION_ERROR",
      "authorName and quote are required.",
      400,
      [
        ...(!isNonEmptyString(body.authorName)
          ? [{ field: "authorName", message: "Author name is required." }]
          : []),
        ...(!isNonEmptyString(body.quote)
          ? [{ field: "quote", message: "Testimonial quote is required." }]
          : []),
      ]
    );
  }

  try {
    const created = await createTestimonial({
      id: body.id,
      authorName: body.authorName.trim(),
      role: body.role?.trim() || "",
      company: body.company?.trim() || "",
      location: body.location?.trim() || "",
      rating: typeof body.rating === "number" ? body.rating : 5,
      headline: body.headline?.trim() || "",
      quote: body.quote.trim(),
      avatarUrl: body.avatarUrl?.trim() || "",
      featured: body.featured ?? true,
      displayOrder: body.displayOrder,
    });
    return jsonOk(created, 201);
  } catch (error) {
    console.error("[POST /api/cms/testimonials] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to create testimonial.", 500);
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<Partial<CmsTestimonial>>(request);
  if (!parsed.ok) return parsed.response;

  const { id, ...patch } = parsed.data;
  if (!isNonEmptyString(id)) {
    return jsonError("VALIDATION_ERROR", "Testimonial id is required.", 400);
  }

  try {
    const updated = await updateTestimonial(id.trim(), patch);
    if (!updated) {
      return jsonError("NOT_FOUND", `Testimonial "${id}" not found.`, 404);
    }
    return jsonOk(updated);
  } catch (error) {
    console.error("[PUT /api/cms/testimonials] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to update testimonial.", 500);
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
    return jsonError("VALIDATION_ERROR", "Testimonial id is required.", 400);
  }

  try {
    const removed = await deleteTestimonial(id.trim());
    if (!removed) {
      return jsonError("NOT_FOUND", `Testimonial "${id}" not found.`, 404);
    }
    return jsonOk({ deleted: removed });
  } catch (error) {
    console.error("[DELETE /api/cms/testimonials] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to delete testimonial.", 500);
  }
}
