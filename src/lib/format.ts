/**
 * Formats an integer LKR amount without decimals (e.g. "Rs. 3,450").
 */
export function formatLkr(amount: number, currencySymbol = "Rs."): string {
  const rounded = Math.round(Number(amount) || 0);
  return `${currencySymbol} ${rounded.toLocaleString("en-LK")}`;
}

/**
 * Validates Sri Lanka mobile numbers in local 07X or +947X format.
 */
export const SL_MOBILE_REGEX =
  /^(?:(?:\+?94|0)7(?:0|1|2|4|5|6|7|8))[\s-]?\d{3}[\s-]?\d{4}$/;

export function isValidSriLankaMobile(phone: string): boolean {
  return SL_MOBILE_REGEX.test(phone.trim());
}

/**
 * Builds a wa.me link targeting the configured Sri Lanka WhatsApp number.
 */
export function buildWhatsAppUrl(message?: string, whatsappNumber = "94741134881"): string {
  const cleanNum = whatsappNumber.replace(/[^\d]/g, "") || "94741134881";
  const base = `https://wa.me/${cleanNum}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}
