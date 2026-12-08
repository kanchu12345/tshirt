import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { makeId, normalizeSriLankaPhone } from "./api-helpers";
import { getCmsSnapshot } from "./cms";
import type {
  InquiryEstimate,
  InquiryRecord,
  InquiryStatus,
  InquiryType,
} from "./cms-types";

export const INQUIRIES_DATA_FILE = path.join(process.cwd(), "data", "inquiries.json");

interface InquiriesStoreFile {
  inquiries: InquiryRecord[];
  updatedAt: string;
}

let inquiryWriteQueue: Promise<unknown> = Promise.resolve();

function withInquiryLock<T>(task: () => Promise<T>): Promise<T> {
  const next = inquiryWriteQueue.then(task, task);
  inquiryWriteQueue = next.catch(() => undefined);
  return next;
}

async function readInquiriesStore(): Promise<InquiriesStoreFile> {
  try {
    const raw = await readFile(INQUIRIES_DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<InquiriesStoreFile>;
    return {
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") {
      return { inquiries: [], updatedAt: new Date().toISOString() };
    }
    throw err;
  }
}

async function writeInquiriesStore(store: InquiriesStoreFile): Promise<void> {
  await mkdir(path.dirname(INQUIRIES_DATA_FILE), { recursive: true });
  const payload = JSON.stringify(
    {
      inquiries: store.inquiries,
      updatedAt: new Date().toISOString(),
    },
    null,
    2
  );
  const tmp = `${INQUIRIES_DATA_FILE}.tmp-${process.pid}-${Date.now()}`;
  await writeFile(tmp, payload, "utf8");
  try {
    await rename(tmp, INQUIRIES_DATA_FILE);
  } catch {
    await writeFile(INQUIRIES_DATA_FILE, payload, "utf8");
    await unlink(tmp).catch(() => undefined);
  }
}

function estimateQuotePricing(input: {
  garmentStyle?: string;
  printMethod?: string;
  placements?: string[];
  quantity?: number;
}): InquiryEstimate {
  const qty = Math.max(1, Math.round(input.quantity || 20));
  const styleLower = (input.garmentStyle || "").toLowerCase();
  const methodLower = (input.printMethod || "").toLowerCase();

  let baseBlank = 1650;
  if (styleLower.includes("hoodie") || styleLower.includes("320")) baseBlank = 3900;
  else if (styleLower.includes("polo") || styleLower.includes("220")) baseBlank = 2350;
  else if (styleLower.includes("240") || styleLower.includes("oversized")) baseBlank = 2450;
  else if (styleLower.includes("oxford") || styleLower.includes("uniform")) baseBlank = 3100;
  else if (styleLower.includes("cap")) baseBlank = 850;
  else if (styleLower.includes("jersey") || styleLower.includes("sublimation")) baseBlank = 1750;
  else if (styleLower.includes("tote") || styleLower.includes("bag")) baseBlank = 750;

  let printUnit = 650;
  let turnaroundLabel = "5 to 8 working days";
  if (methodLower.includes("embroid")) {
    printUnit = 750;
    turnaroundLabel = "6 to 9 working days";
  } else if (methodLower.includes("dtf")) {
    printUnit = 800;
    turnaroundLabel = "4 to 6 working days";
  } else if (methodLower.includes("sublim")) {
    printUnit = 550;
    turnaroundLabel = "6 to 8 working days";
  } else if (methodLower.includes("blank") || methodLower.includes("no print")) {
    printUnit = 0;
    turnaroundLabel = "2 to 4 working days";
  }

  const extraPlacements = Math.max(0, (input.placements?.length || 1) - 1);
  const placementCost = extraPlacements * 300;

  let discountPercent = 0;
  if (qty >= 500) discountPercent = 35;
  else if (qty >= 250) discountPercent = 28;
  else if (qty >= 100) discountPercent = 22;
  else if (qty >= 50) discountPercent = 14;
  else if (qty >= 25) discountPercent = 8;

  const grossUnit = baseBlank + printUnit + placementCost;
  const discountedUnit = Math.round(grossUnit * (1 - discountPercent / 100));
  const unitLowLkr = Math.max(500, Math.round((discountedUnit * 0.92) / 10) * 10);
  const unitHighLkr = Math.max(unitLowLkr, Math.round((discountedUnit * 1.1) / 10) * 10);

  return {
    unitLowLkr,
    unitHighLkr,
    totalLowLkr: unitLowLkr * qty,
    totalHighLkr: unitHighLkr * qty,
    discountPercent,
    turnaroundLabel,
  };
}

export async function listInquiries(filters?: {
  type?: InquiryType;
  status?: InquiryStatus;
  q?: string;
}): Promise<InquiryRecord[]> {
  const store = await readInquiriesStore();
  let items = [...store.inquiries];

  if (filters?.type) {
    items = items.filter((i) => i.type === filters.type);
  }
  if (filters?.status) {
    items = items.filter((i) => i.status === filters.status);
  }
  if (filters?.q) {
    const needle = filters.q.toLowerCase().trim();
    items = items.filter(
      (i) =>
        i.referenceNumber.toLowerCase().includes(needle) ||
        i.name.toLowerCase().includes(needle) ||
        i.phone.toLowerCase().includes(needle) ||
        (i.email && i.email.toLowerCase().includes(needle)) ||
        (i.company && i.company.toLowerCase().includes(needle)) ||
        i.message.toLowerCase().includes(needle)
    );
  }

  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getInquiryById(id: string): Promise<InquiryRecord | null> {
  const store = await readInquiriesStore();
  return store.inquiries.find((i) => i.id === id) ?? null;
}

export interface CreateInquiryInput {
  type: InquiryType;
  name: string;
  phone: string;
  email?: string;
  company?: string;
  topic?: string;
  orderId?: string;
  category?: string;
  garmentStyle?: string;
  printMethod?: string;
  placements?: string[];
  quantity?: number;
  quantityRange?: string;
  productSlug?: string;
  targetDate?: string;
  deliveryCity?: string;
  needsDesignHelp?: boolean;
  artworkUrl?: string;
  sizeBreakdown?: Record<string, number>;
  message: string;
}

export async function createInquiry(
  input: CreateInquiryInput
): Promise<InquiryRecord> {
  const cms = await getCmsSnapshot();
  const waIntl = cms.siteSettings.whatsappInternational || "94741134881";
  const brandName = cms.siteSettings.brandName || "Thread & Stitch";

  return withInquiryLock(async () => {
    const store = await readInquiriesStore();
    const now = new Date().toISOString();
    const seq = String(store.inquiries.length + 1).padStart(4, "0");
    const prefix = input.type === "quote" ? "TSQ" : "TSC";
    const referenceNumber = `${prefix}-${new Date().getFullYear()}-${seq}`;
    const normalizedPhone = normalizeSriLankaPhone(input.phone);

    const estimate =
      input.type === "quote"
        ? estimateQuotePricing({
            garmentStyle: input.garmentStyle || input.category,
            printMethod: input.printMethod,
            placements: input.placements,
            quantity: input.quantity,
          })
        : undefined;

    const waLines =
      input.type === "quote"
        ? [
            `Hi ${brandName}, I submitted Quote Request ${referenceNumber}:`,
            `Name: ${input.name}`,
            `Mobile: ${normalizedPhone}`,
            input.category ? `Category: ${input.category}` : "",
            input.garmentStyle ? `Garment: ${input.garmentStyle}` : "",
            input.printMethod ? `Print Method: ${input.printMethod}` : "",
            input.quantity ? `Quantity: ${input.quantity} pcs` : input.quantityRange ? `Quantity: ${input.quantityRange}` : "",
            input.deliveryCity ? `City: ${input.deliveryCity}` : "",
            input.message ? `Notes: ${input.message}` : "",
          ].filter(Boolean)
        : [
            `Hi ${brandName}, I sent Inquiry ${referenceNumber}:`,
            `Name: ${input.name}`,
            `Mobile: ${normalizedPhone}`,
            input.topic ? `Topic: ${input.topic}` : "",
            input.orderId ? `Order Ref: ${input.orderId}` : "",
            `Message: ${input.message}`,
          ].filter(Boolean);

    const whatsappSummaryUrl = `https://wa.me/${waIntl}?text=${encodeURIComponent(
      waLines.join("\n")
    )}`;

    const record: InquiryRecord = {
      id: makeId("inq"),
      referenceNumber,
      type: input.type,
      status: "NEW",
      name: input.name.trim(),
      phone: normalizedPhone,
      ...(input.email?.trim() ? { email: input.email.trim() } : {}),
      ...(input.company?.trim() ? { company: input.company.trim() } : {}),
      ...(input.topic?.trim() ? { topic: input.topic.trim() } : {}),
      ...(input.orderId?.trim() ? { orderId: input.orderId.trim() } : {}),
      ...(input.category?.trim() ? { category: input.category.trim() } : {}),
      ...(input.garmentStyle?.trim() ? { garmentStyle: input.garmentStyle.trim() } : {}),
      ...(input.printMethod?.trim() ? { printMethod: input.printMethod.trim() } : {}),
      ...(Array.isArray(input.placements) && input.placements.length > 0
        ? { placements: input.placements }
        : {}),
      ...(input.quantity !== undefined ? { quantity: input.quantity } : {}),
      ...(input.quantityRange?.trim() ? { quantityRange: input.quantityRange.trim() } : {}),
      ...(input.productSlug?.trim() ? { productSlug: input.productSlug.trim() } : {}),
      ...(input.targetDate?.trim() ? { targetDate: input.targetDate.trim() } : {}),
      ...(input.deliveryCity?.trim() ? { deliveryCity: input.deliveryCity.trim() } : {}),
      ...(input.needsDesignHelp !== undefined
        ? { needsDesignHelp: Boolean(input.needsDesignHelp) }
        : {}),
      ...(input.artworkUrl?.trim() ? { artworkUrl: input.artworkUrl.trim() } : {}),
      ...(input.sizeBreakdown ? { sizeBreakdown: input.sizeBreakdown } : {}),
      ...(estimate ? { estimate } : {}),
      message: input.message.trim(),
      whatsappSummaryUrl,
      createdAt: now,
      updatedAt: now,
    };

    store.inquiries.unshift(record);
    await writeInquiriesStore(store);
    return record;
  });
}

export async function updateInquiry(
  id: string,
  patch: { status?: InquiryStatus; adminNotes?: string }
): Promise<InquiryRecord | null> {
  return withInquiryLock(async () => {
    const store = await readInquiriesStore();
    const idx = store.inquiries.findIndex((i) => i.id === id);
    if (idx === -1) return null;

    const updated: InquiryRecord = {
      ...store.inquiries[idx],
      ...(patch.status ? { status: patch.status } : {}),
      ...(patch.adminNotes !== undefined ? { adminNotes: patch.adminNotes } : {}),
      updatedAt: new Date().toISOString(),
    };
    store.inquiries[idx] = updated;
    await writeInquiriesStore(store);
    return updated;
  });
}

export async function deleteInquiry(id: string): Promise<InquiryRecord | null> {
  return withInquiryLock(async () => {
    const store = await readInquiriesStore();
    const idx = store.inquiries.findIndex((i) => i.id === id);
    if (idx === -1) return null;
    const [removed] = store.inquiries.splice(idx, 1);
    await writeInquiriesStore(store);
    return removed;
  });
}
