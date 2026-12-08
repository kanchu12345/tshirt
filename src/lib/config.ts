const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://threadandstitch.lk";

export const SITE_CONFIG = {
  siteUrl: rawSiteUrl.replace(/\/+$/, ""),
  brandName: process.env.NEXT_PUBLIC_BRAND_NAME || "Thread & Stitch",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "94741134881",
  whatsappDisplay: "074 113 4881",
  telephoneE164: "+94741134881",
  currency: process.env.NEXT_PUBLIC_CURRENCY || "LKR",
  currencySymbol: "Rs.",
  locale: "en_LK",
  freeDeliveryThresholdLkr: 7500,
  colomboDeliveryFeeLkr: 350,
  outstationDeliveryFeeLkr: 550,
  designCredit: {
    prefix: "Design by",
    brand: "Infinite Web Design",
    url: "https://infiniteweb.dev/",
  },
} as const;
