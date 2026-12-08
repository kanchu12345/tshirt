/**
 * Thread & Stitch — Formatting, Sri Lanka Validation & Quote Estimator
 *
 * Direct ES2022 port of src/lib/format.ts, src/lib/api-helpers.ts,
 * and estimateQuotePricing() from src/lib/inquiries.ts.
 */

/**
 * Validates Sri Lanka mobile numbers in local 07X or +947X format.
 */
export const SL_MOBILE_REGEX =
  /^(?:(?:\+?94|0)7(?:0|1|2|4|5|6|7|8))[\s-]?\d{3}[\s-]?\d{4}$/;

/**
 * Formats an integer LKR amount without decimals (e.g. "Rs. 3,450").
 */
export function formatLkr(amount, currencySymbol = "Rs.") {
  const rounded = Math.round(Number(amount) || 0);
  return `${currencySymbol} ${rounded.toLocaleString("en-LK")}`;
}

/**
 * Returns true if the phone string matches a valid Sri Lankan mobile number.
 */
export function isValidSriLankaMobile(phone) {
  if (typeof phone !== "string") return false;
  return SL_MOBILE_REGEX.test(phone.trim());
}

/**
 * Normalizes a Sri Lankan mobile number into local 10-digit 07XXXXXXXX format.
 */
export function normalizeSriLankaPhone(phone) {
  const digits = String(phone || "").replace(/[^\d]/g, "");
  if (digits.startsWith("94") && digits.length === 11) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

/**
 * Basic email validation helper.
 */
export function isValidEmail(email) {
  if (typeof email !== "string") return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Builds a wa.me link targeting the configured Sri Lanka WhatsApp number.
 */
export function buildWhatsAppUrl(message, whatsappNumber = "94741134881") {
  const cleanNum = String(whatsappNumber || "").replace(/[^\d]/g, "") || "94741134881";
  const base = `https://wa.me/${cleanNum}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

/**
 * Estimates bulk custom apparel pricing in LKR based on garment style,
 * printing/embroidery method, placement count, and order quantity.
 */
export function estimateQuotePricing(input = {}) {
  const qty = Math.max(1, Math.round(Number(input.quantity) || 20));
  const styleLower = String(input.garmentStyle || "").toLowerCase();
  const methodLower = String(input.printMethod || "").toLowerCase();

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

  const placementsCount = Array.isArray(input.placements) ? input.placements.length : 1;
  const extraPlacements = Math.max(0, placementsCount - 1);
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
    turnaroundLabel
  };
}

/**
 * Generates a URL-safe slug from text.
 */
export function slugify(input) {
  return String(input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/**
 * Generates a compact unique ID with prefix (e.g., "inq-a1b2c3d4").
 */
export function makeId(prefix = "id") {
  let rand = "";
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    rand = crypto.randomUUID().replace(/-/g, "").slice(0, 10);
  } else {
    rand = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`.slice(0, 10);
  }
  return `${prefix}-${rand}`;
}

/**
 * Sanitizes a filename stem for storage/upload paths.
 */
export function sanitizeFilename(name) {
  const base = String(name || "").replace(/\.[^.]+$/, "");
  const clean = base
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return (clean || "upload").slice(0, 60);
}
