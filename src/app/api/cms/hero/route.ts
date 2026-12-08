import { requireAdminSession } from "@/lib/admin-auth";
import { isNonEmptyString, jsonError, jsonOk, parseJsonBody } from "@/lib/api-helpers";
import {
  createHeroSlide,
  createMobilePromoCard,
  deleteHeroItem,
  getHeroContent,
  replaceHeroContent,
  updateHeroSlide,
  updateMobilePromoCard,
} from "@/lib/cms";
import type { CmsHeroSlide, CmsMobilePromoCard } from "@/lib/cms-types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getHeroContent();
    return jsonOk(data);
  } catch (error) {
    console.error("[GET /api/cms/hero] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to load hero content.", 500);
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<
    Partial<CmsHeroSlide> &
      Partial<CmsMobilePromoCard> & {
        target?: "heroSlide" | "mobilePromoCard";
      }
  >(request);
  if (!parsed.ok) return parsed.response;

  const body = parsed.data;
  if (!isNonEmptyString(body.title)) {
    return jsonError("VALIDATION_ERROR", "Title is required.", 400, [
      { field: "title", message: "Title is required." },
    ]);
  }

  try {
    if (body.target === "mobilePromoCard") {
      const created = await createMobilePromoCard({
        id: body.id,
        eyebrow: body.eyebrow?.trim(),
        title: body.title.trim(),
        subtitle: body.subtitle?.trim() || "",
        ctaLabel: body.ctaLabel?.trim() || "Explore",
        ctaHref: body.ctaHref?.trim() || "/shop",
        imageUrl: body.imageUrl?.trim() || "",
        imageAlt: body.imageAlt?.trim() || body.title.trim(),
        displayOrder: body.displayOrder,
        isVisible: body.isVisible ?? true,
      });
      return jsonOk({ target: "mobilePromoCard", item: created }, 201);
    }

    const created = await createHeroSlide({
      id: body.id,
      eyebrow: body.eyebrow?.trim() || "",
      title: body.title.trim(),
      subtitle: body.subtitle?.trim() || "",
      ctaLabel: body.ctaLabel?.trim() || "Explore",
      ctaHref: body.ctaHref?.trim() || "/shop",
      secondaryCtaLabel: body.secondaryCtaLabel?.trim(),
      secondaryCtaHref: body.secondaryCtaHref?.trim(),
      imageUrl: body.imageUrl?.trim() || "",
      imageAlt: body.imageAlt?.trim() || body.title.trim(),
      displayOrder: body.displayOrder,
      isVisible: body.isVisible ?? true,
    });
    return jsonOk({ target: "heroSlide", item: created }, 201);
  } catch (error) {
    console.error("[POST /api/cms/hero] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to create hero item.", 500);
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<
    Partial<CmsHeroSlide> &
      Partial<CmsMobilePromoCard> & {
        target?: "heroSlide" | "mobilePromoCard";
        heroSlides?: CmsHeroSlide[];
        mobilePromoCards?: CmsMobilePromoCard[];
      }
  >(request);
  if (!parsed.ok) return parsed.response;

  const body = parsed.data;

  try {
    // Bulk update support for reordering / saving all slides & promo cards
    if (Array.isArray(body.heroSlides) || Array.isArray(body.mobilePromoCards)) {
      const updated = await replaceHeroContent({
        heroSlides: body.heroSlides,
        mobilePromoCards: body.mobilePromoCards,
      });
      return jsonOk(updated);
    }

    if (!isNonEmptyString(body.id)) {
      return jsonError(
        "VALIDATION_ERROR",
        "Provide an item id or heroSlides/mobilePromoCards arrays.",
        400
      );
    }

    const { id, target: _t, ...patch } = body;
    void _t;

    if (body.target === "mobilePromoCard") {
      const updated = await updateMobilePromoCard(id.trim(), patch);
      if (!updated) {
        return jsonError("NOT_FOUND", `Mobile promo card "${id}" not found.`, 404);
      }
      return jsonOk({ target: "mobilePromoCard", item: updated });
    }

    const slideUpdated = await updateHeroSlide(id.trim(), patch);
    if (slideUpdated) {
      return jsonOk({ target: "heroSlide", item: slideUpdated });
    }

    // Fallback check in mobilePromoCards when target wasn't specified
    if (!body.target) {
      const cardUpdated = await updateMobilePromoCard(id.trim(), patch);
      if (cardUpdated) {
        return jsonOk({ target: "mobilePromoCard", item: cardUpdated });
      }
    }

    return jsonError("NOT_FOUND", `Hero item "${id}" not found.`, 404);
  } catch (error) {
    console.error("[PUT /api/cms/hero] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to update hero content.", 500);
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  let id = searchParams.get("id");
  const targetParam = searchParams.get("target") as
    | "heroSlide"
    | "mobilePromoCard"
    | null;
  let target = targetParam || undefined;

  if (!id) {
    const parsed = await parseJsonBody<{
      id?: string;
      target?: "heroSlide" | "mobilePromoCard";
    }>(request).catch(() => null);
    if (parsed && parsed.ok) {
      id = parsed.data.id || null;
      if (!target && parsed.data.target) target = parsed.data.target;
    }
  }

  if (!isNonEmptyString(id)) {
    return jsonError("VALIDATION_ERROR", "Hero item id is required.", 400);
  }

  try {
    const result = await deleteHeroItem(id.trim(), target);
    if (!result) {
      return jsonError("NOT_FOUND", `Hero item "${id}" not found.`, 404);
    }
    return jsonOk({ deleted: result.removed, target: result.target });
  } catch (error) {
    console.error("[DELETE /api/cms/hero] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to delete hero item.", 500);
  }
}
