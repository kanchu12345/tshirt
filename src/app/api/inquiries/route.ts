import { requireAdminSession } from "@/lib/admin-auth";
import {
  isNonEmptyString,
  isValidEmail,
  isValidSriLankaMobile,
  jsonError,
  jsonOk,
  parseJsonBody,
} from "@/lib/api-helpers";
import type { InquiryStatus, InquiryType } from "@/lib/cms-types";
import {
  createInquiry,
  deleteInquiry,
  getInquiryById,
  listInquiries,
  updateInquiry,
} from "@/lib/inquiries";

export const dynamic = "force-dynamic";

const VALID_STATUSES = new Set<InquiryStatus>([
  "NEW",
  "REVIEWING",
  "QUOTED",
  "IN_PRODUCTION",
  "RESPONDED",
  "COMPLETED",
  "CANCELLED",
]);

export async function GET(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (id) {
      const single = await getInquiryById(id.trim());
      if (!single) {
        return jsonError("NOT_FOUND", `Inquiry "${id}" not found.`, 404);
      }
      return jsonOk(single);
    }

    const typeParam = searchParams.get("type");
    const statusParam = searchParams.get("status");
    const q = searchParams.get("q") || undefined;

    const type: InquiryType | undefined =
      typeParam === "quote" || typeParam === "contact" ? typeParam : undefined;
    const status: InquiryStatus | undefined =
      statusParam && VALID_STATUSES.has(statusParam as InquiryStatus)
        ? (statusParam as InquiryStatus)
        : undefined;

    const items = await listInquiries({ type, status, q });
    return jsonOk(items);
  } catch (error) {
    console.error("[GET /api/inquiries] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to load inquiries.", 500);
  }
}

export async function POST(request: Request) {
  const parsed = await parseJsonBody<{
    type?: string;
    name?: string;
    contactName?: string;
    phone?: string;
    email?: string;
    company?: string;
    topic?: string;
    orderId?: string;
    category?: string;
    garmentStyle?: string;
    printMethod?: string;
    placements?: string[];
    quantity?: number | string;
    quantityRange?: string;
    productSlug?: string;
    targetDate?: string;
    deliveryCity?: string;
    needsDesignHelp?: boolean;
    artworkUrl?: string;
    sizeBreakdown?: Record<string, number>;
    message?: string;
    notes?: string;
  }>(request);
  if (!parsed.ok) return parsed.response;

  const body = parsed.data;
  const resolvedName = (body.name || body.contactName || "").trim();
  const resolvedPhone = (body.phone || "").trim();
  const resolvedMessage = (body.message || body.notes || "").trim();

  const inferredType: InquiryType =
    body.type === "quote" || body.type === "contact"
      ? body.type
      : body.quantity !== undefined ||
        body.quantityRange ||
        body.printMethod ||
        body.garmentStyle ||
        body.category
      ? "quote"
      : "contact";

  const errors: Array<{ field: string; message: string }> = [];
  if (!resolvedName) {
    errors.push({ field: "name", message: "Name is required." });
  }
  if (!resolvedPhone || !isValidSriLankaMobile(resolvedPhone)) {
    errors.push({
      field: "phone",
      message: "Enter a valid Sri Lankan mobile number (e.g. 074 113 4881).",
    });
  }
  if (body.email && body.email.trim() && !isValidEmail(body.email)) {
    errors.push({ field: "email", message: "Enter a valid email address." });
  }
  if (inferredType === "contact" && !resolvedMessage) {
    errors.push({ field: "message", message: "Message is required." });
  }

  let parsedQty: number | undefined;
  if (body.quantity !== undefined && body.quantity !== "") {
    const num = Number(body.quantity);
    if (!Number.isFinite(num) || num < 1) {
      errors.push({
        field: "quantity",
        message: "Quantity must be a positive number.",
      });
    } else {
      parsedQty = Math.round(num);
    }
  }

  if (errors.length > 0) {
    return jsonError(
      "VALIDATION_ERROR",
      errors[0].message,
      400,
      errors
    );
  }

  try {
    const created = await createInquiry({
      type: inferredType,
      name: resolvedName,
      phone: resolvedPhone,
      email: body.email,
      company: body.company,
      topic: body.topic,
      orderId: body.orderId,
      category: body.category,
      garmentStyle: body.garmentStyle,
      printMethod: body.printMethod,
      placements: Array.isArray(body.placements) ? body.placements : undefined,
      quantity: parsedQty,
      quantityRange: body.quantityRange,
      productSlug: body.productSlug,
      targetDate: body.targetDate,
      deliveryCity: body.deliveryCity,
      needsDesignHelp: body.needsDesignHelp,
      artworkUrl: body.artworkUrl,
      sizeBreakdown: body.sizeBreakdown,
      message:
        resolvedMessage ||
        `Quote request for ${body.garmentStyle || body.category || "custom apparel"}`,
    });
    return jsonOk(created, 201);
  } catch (error) {
    console.error("[POST /api/inquiries] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to submit inquiry.", 500);
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<{
    id?: string;
    status?: string;
    adminNotes?: string;
  }>(request);
  if (!parsed.ok) return parsed.response;

  const { id, status, adminNotes } = parsed.data;
  if (!isNonEmptyString(id)) {
    return jsonError("VALIDATION_ERROR", "Inquiry id is required.", 400);
  }

  if (status !== undefined && !VALID_STATUSES.has(status as InquiryStatus)) {
    return jsonError(
      "VALIDATION_ERROR",
      `Invalid status. Allowed: ${Array.from(VALID_STATUSES).join(", ")}.`,
      400
    );
  }

  try {
    const updated = await updateInquiry(id.trim(), {
      status: status as InquiryStatus | undefined,
      adminNotes,
    });
    if (!updated) {
      return jsonError("NOT_FOUND", `Inquiry "${id}" not found.`, 404);
    }
    return jsonOk(updated);
  } catch (error) {
    console.error("[PATCH /api/inquiries] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to update inquiry.", 500);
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
    return jsonError("VALIDATION_ERROR", "Inquiry id is required.", 400);
  }

  try {
    const removed = await deleteInquiry(id.trim());
    if (!removed) {
      return jsonError("NOT_FOUND", `Inquiry "${id}" not found.`, 404);
    }
    return jsonOk({ deleted: removed });
  } catch (error) {
    console.error("[DELETE /api/inquiries] Failed:", error);
    return jsonError("INTERNAL_ERROR", "Failed to delete inquiry.", 500);
  }
}
