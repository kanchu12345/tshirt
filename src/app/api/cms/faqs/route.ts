import { requireAdminSession } from "@/lib/admin-auth";
import { isNonEmptyString, jsonError, jsonOk, parseJsonBody } from "@/lib/api-helpers";
import { createFaq, deleteFaq, listFaqs, updateFaq } from "@/lib/cms";
import type { CmsFaq } from "@/lib/cms-types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || undefined;
    const items = await listFaqs(category);
    return jsonOk(items);
  } catch (error) {
    console.error("[GET /api/cms/faqs] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to load FAQs.", 500);
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<Partial<CmsFaq>>(request);
  if (!parsed.ok) return parsed.response;

  const body = parsed.data;
  if (!isNonEmptyString(body.question) || !isNonEmptyString(body.answer)) {
    return jsonError("VALIDATION_ERROR", "question and answer are required.", 400, [
      ...(!isNonEmptyString(body.question)
        ? [{ field: "question", message: "FAQ question is required." }]
        : []),
      ...(!isNonEmptyString(body.answer)
        ? [{ field: "answer", message: "FAQ answer is required." }]
        : []),
    ]);
  }

  try {
    const created = await createFaq({
      id: body.id,
      category: body.category?.trim() || "Ordering & MOQ",
      question: body.question.trim(),
      answer: body.answer.trim(),
      displayOrder: typeof body.displayOrder === "number" ? body.displayOrder : 99,
      isFeaturedOnHome: body.isFeaturedOnHome,
    });
    return jsonOk(created, 201);
  } catch (error) {
    console.error("[POST /api/cms/faqs] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to create FAQ.", 500);
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<Partial<CmsFaq>>(request);
  if (!parsed.ok) return parsed.response;

  const { id, ...patch } = parsed.data;
  if (!isNonEmptyString(id)) {
    return jsonError("VALIDATION_ERROR", "FAQ id is required.", 400);
  }

  try {
    const updated = await updateFaq(id.trim(), patch);
    if (!updated) {
      return jsonError("NOT_FOUND", `FAQ "${id}" not found.`, 404);
    }
    return jsonOk(updated);
  } catch (error) {
    console.error("[PUT /api/cms/faqs] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to update FAQ.", 500);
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
    return jsonError("VALIDATION_ERROR", "FAQ id is required.", 400);
  }

  try {
    const removed = await deleteFaq(id.trim());
    if (!removed) {
      return jsonError("NOT_FOUND", `FAQ "${id}" not found.`, 404);
    }
    return jsonOk({ deleted: removed });
  } catch (error) {
    console.error("[DELETE /api/cms/faqs] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to delete FAQ.", 500);
  }
}
