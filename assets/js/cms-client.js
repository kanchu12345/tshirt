/**
 * Thread & Stitch — Unified CMS, Media & Inquiries Client
 *
 * Supports three transparent backend modes controlled by firebase-config.js:
 * 1. Firebase Mode: Cloud Firestore split model (cms/{site,home,catalog,content,pages},
 *    media/{id}, inquiries/{id}) + Cloudinary unsigned upload, optional Firebase Storage,
 *    or Spark-safe WebP/JPEG Data-URLs.
 * 2. PHP Mode (BACKEND_MODE = "php"): Shared/cPanel/XAMPP endpoints under ./php/*.php.
 * 3. Static Fallback Mode: Reads canonical ./data/cms.json automatically whenever
 *    Firebase is not configured or cms/site has not been seeded yet.
 */

import {
  BACKEND_MODE,
  FIREBASE_OPTIONS,
  getEffectiveBackendMode,
  getFirebaseStorage,
  getFirestoreDb,
  isFirebaseConfigured,
  loadFirebaseFirestoreSdk,
  loadFirebaseStorageSdk
} from "./firebase-config.js";
import {
  buildWhatsAppUrl,
  estimateQuotePricing,
  isValidSriLankaMobile,
  makeId,
  normalizeSriLankaPhone,
  sanitizeFilename,
  slugify
} from "./format.js";
import { resolvePath } from "./path-utils.js";

const CACHE_STORAGE_KEY = "ts_cms_snapshot_cache_v3";
const CACHE_VERSION = "20261211b";
const STATIC_CMS_PATH = "data/cms.json?v=20261211b";
const BG_SYNC_STORAGE_KEY = "ts_cms_last_bg_sync_v1";
const BG_SYNC_COOLDOWN_MS = 25 * 1000;
const FIRESTORE_READ_TIMEOUT_MS = 4500;
const MAX_UPLOAD_INPUT_BYTES = 10 * 1024 * 1024; // 10 MB pre-compression cap
const MAX_STORAGE_BYTES = 5 * 1024 * 1024; // 5 MB Firebase Storage / PHP cap
const MAX_SPARK_DATA_URL_BYTES = 250 * 1024; // 250 KB Firestore doc-safe cap

const ALLOWED_IMAGE_EXTENSIONS = new Set(["png", "jpg", "jpeg", "webp", "svg", "gif", "ico"]);

const SECTION_DOCS = ["site", "home", "catalog", "content", "pages"];

const PROPERTY_TO_DOC = {
  schemaVersion: "site",
  siteSettings: "site",
  navigation: "site",
  heroSlides: "home",
  mobilePromoCards: "home",
  homeSections: "home",
  categories: "catalog",
  products: "catalog",
  clientLogos: "content",
  testimonials: "content",
  faqs: "content",
  pages: "pages"
};

let _memoryCache = null;
let _memoryCacheAt = 0;
let _bgSyncPromise = null;

let _backendStatus = {
  mode: getEffectiveBackendMode(),
  configuredMode: BACKEND_MODE,
  firebaseConfigured: isFirebaseConfigured(),
  firestoreSeeded: null,
  source: getEffectiveBackendMode() === "php" ? "php" : "static_json",
  label:
    getEffectiveBackendMode() === "firebase"
      ? "Firebase Live"
      : getEffectiveBackendMode() === "php"
      ? "PHP Mode"
      : "Static Fallback (data/cms.json)",
  updatedAt: null,
  notice: null
};

function updateStatus(patch) {
  _backendStatus = {
    ..._backendStatus,
    ...patch,
    configuredMode: BACKEND_MODE,
    firebaseConfigured: isFirebaseConfigured()
  };
  return _backendStatus;
}

/**
 * Returns the latest active backend status for UI pills and diagnostics.
 */
export function getBackendStatus() {
  return { ..._backendStatus };
}

/**
 * Clears in-memory and localStorage snapshot caches so subsequent reads fetch fresh data.
 */
export function invalidateCmsCache() {
  _memoryCache = null;
  _memoryCacheAt = 0;
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(CACHE_STORAGE_KEY);
    }
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem(BG_SYNC_STORAGE_KEY);
    }
  } catch {
    // Ignore storage access errors
  }
}

function readLocalCache() {
  if (_memoryCache) {
    return _memoryCache;
  }
  try {
    if (typeof localStorage === "undefined") return null;
    const raw = localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.snapshot || !parsed.savedAt) return null;
    if (parsed.version !== CACHE_VERSION) return null;
    _memoryCache = parsed.snapshot;
    _memoryCacheAt = parsed.savedAt;
    return parsed.snapshot;
  } catch {
    return null;
  }
}

function writeLocalCache(snapshot, source = "static_json") {
  const now = Date.now();
  _memoryCache = snapshot;
  _memoryCacheAt = now;
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(
        CACHE_STORAGE_KEY,
        JSON.stringify({ version: CACHE_VERSION, savedAt: now, source, snapshot })
      );
    }
  } catch {
    // Ignore quota errors (e.g. large mediaLibrary)
  }
}

function stripUndefined(value) {
  if (Array.isArray(value)) {
    return value.map(stripUndefined).filter((v) => v !== undefined);
  }
  if (value !== null && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out;
  }
  return value;
}

export function deriveWhatsAppFields(rawWhatsappOrPhone) {
  const digits = String(rawWhatsappOrPhone || "").replace(/\D/g, "");
  if (!digits) {
    return null;
  }
  let localDigits = digits;
  let intlDigits = digits;
  if (digits.startsWith("94") && digits.length === 11) {
    localDigits = `0${digits.slice(2)}`;
    intlDigits = digits;
  } else if (digits.startsWith("0") && digits.length === 10) {
    localDigits = digits;
    intlDigits = `94${digits.slice(1)}`;
  } else if (digits.length === 9) {
    localDigits = `0${digits}`;
    intlDigits = `94${digits}`;
  }
  const prettyLocal =
    localDigits.length === 10
      ? `${localDigits.slice(0, 3)} ${localDigits.slice(3, 6)} ${localDigits.slice(6)}`
      : String(rawWhatsappOrPhone || "").trim();
  return {
    whatsapp: prettyLocal,
    whatsappRaw: localDigits,
    whatsappInternational: intlDigits,
    whatsappUrl: `https://wa.me/${intlDigits}`
  };
}

function unifyLinkedSnapshotFields(s) {
  const settings = s.siteSettings || {};

  // 1. Single source of truth for WhatsApp & Phone formats
  const waSource = settings.whatsapp || settings.whatsappRaw || settings.phone || "";
  const derivedWa = deriveWhatsAppFields(waSource);
  if (derivedWa) {
    settings.whatsapp = settings.whatsapp || derivedWa.whatsapp;
    settings.whatsappRaw = derivedWa.whatsappRaw;
    settings.whatsappInternational = derivedWa.whatsappInternational;
    settings.whatsappUrl = derivedWa.whatsappUrl;
    if (settings.socialLinks && typeof settings.socialLinks === "object") {
      settings.socialLinks.whatsapp = derivedWa.whatsappUrl;
    }
  }

  // 2. Single source of truth for Header CTA button (siteSettings <-> navigation.ctaButton)
  if (s.navigation) {
    if (settings.headerCtaText) {
      s.navigation.ctaButton = {
        label: settings.headerCtaText,
        href: settings.headerCtaHref || s.navigation.ctaButton?.href || "/custom-orders"
      };
    } else if (s.navigation.ctaButton?.label) {
      settings.headerCtaText = s.navigation.ctaButton.label;
      settings.headerCtaHref = s.navigation.ctaButton.href || "/custom-orders";
    }

    // Mobile drawer quick WhatsApp CTA always uses current WhatsApp number
    if (settings.whatsappUrl) {
      s.navigation.mobileQuickCta = {
        label: `WhatsApp ${settings.whatsapp || ""}`.trim(),
        href: settings.whatsappUrl
      };
    }
  }

  // 3. Single source of truth for Categories -> Top Header Dropdowns & Footer Category Links
  const activeCats = [...(s.categories || [])]
    .filter((c) => c && c.slug && c.isVisible !== false)
    .sort((a, b) => (Number(a.displayOrder) || 99) - (Number(b.displayOrder) || 99));

  if (activeCats.length > 0 && s.navigation) {
    const existingNavCats = Array.isArray(s.navigation.mainCategories)
      ? s.navigation.mainCategories
      : [];

    s.navigation.mainCategories = activeCats.map((cat) => {
      const prevNav = existingNavCats.find((m) => m.slug === cat.slug);
      const catSubs = Array.isArray(cat.subcategories) ? cat.subcategories.filter(Boolean) : [];
      let subcategories = [];
      if (catSubs.length > 0) {
        subcategories = catSubs.map((subLabel) => {
          const sSlug = slugify(subLabel);
          const existingSub = (prevNav?.subcategories || []).find(
            (ps) => ps.slug === sSlug || ps.label === subLabel
          );
          return {
            label: subLabel,
            slug: sSlug,
            href: existingSub?.href || `/shop/${cat.slug}?style=${sSlug}`
          };
        });
      } else if (Array.isArray(prevNav?.subcategories)) {
        subcategories = prevNav.subcategories;
      }
      return {
        id: cat.id || prevNav?.id || `cat-${cat.slug}`,
        label: cat.name,
        slug: cat.slug,
        href: `/shop/${cat.slug}`,
        isVisible: cat.isVisible !== false,
        subcategories
      };
    });

    // Keep Footer "Find It Fast" / category column automatically synced with active categories
    if (Array.isArray(s.navigation.footerColumns)) {
      s.navigation.footerColumns = s.navigation.footerColumns.map((col, idx) => {
        const isCatCol =
          /find it fast|categor|products|apparel/i.test(String(col?.title || "")) ||
          (Array.isArray(col?.links) &&
            col.links.length > 0 &&
            col.links.every((l) => String(l?.href || "").startsWith("/shop/")));
        if (isCatCol) {
          return {
            ...col,
            links: activeCats.map((c) => ({
              label: c.name,
              href: `/shop/${c.slug}`
            }))
          };
        }
        // Sync first footer column title with Brand Name if it holds brand links
        if (idx === 0 && settings.brandName) {
          return {
            ...col,
            title: settings.brandName
          };
        }
        return col;
      });
    }
  }

  // 4. Sync Welcome left photo (imageUrl <-> primaryImageUrl) & Phone Trust Pillar
  if (s.homeSections) {
    const w = s.homeSections.welcomeAbout;
    if (w && typeof w === "object") {
      const leftImg = w.imageUrl || w.primaryImageUrl || "";
      w.imageUrl = leftImg;
      w.primaryImageUrl = leftImg;
    }
    const items = s.homeSections.trustPillars?.items;
    if (Array.isArray(items) && settings.phone) {
      items.forEach((item) => {
        if (
          item &&
          String(item.icon || "").toLowerCase() === "phone" &&
          /^\+?\d[\d\s-]{7,}$/.test(String(item.description || "").trim())
        ) {
          item.description = settings.phone;
        }
      });
    }
  }

  // 5. Sync Address, Hours & Custom Orders <-> Get a Quote across inner pages
  if (s.pages && typeof s.pages === "object") {
    if (s.pages.about?.locationHighlight) {
      if (settings.address) s.pages.about.locationHighlight.address = settings.address;
      if (settings.openingHours) s.pages.about.locationHighlight.hours = settings.openingHours;
    }
    if (s.pages.customOrders) {
      const co = s.pages.customOrders;
      s.pages.getAQuote = {
        ...(s.pages.getAQuote || {}),
        eyebrow: co.eyebrow || s.pages.getAQuote?.eyebrow || "Custom & Bulk Orders",
        heading: co.heading || s.pages.getAQuote?.heading || "Custom Apparel & Bulk Quote",
        subtitle: co.subtitle || s.pages.getAQuote?.subtitle || "",
        bannerImageUrl: co.bannerImageUrl || s.pages.getAQuote?.bannerImageUrl || "",
        formHeading: co.formHeading || s.pages.getAQuote?.formHeading || "Request a Free Quotation",
        formSubheading: co.formSubheading || s.pages.getAQuote?.formSubheading || "",
        submitLabel: co.submitLabel || s.pages.getAQuote?.submitLabel || "Get Instant Estimate & Send Quote"
      };
    }
  }

  return s;
}

function normalizeSnapshot(raw) {
  const s = raw && typeof raw === "object" ? { ...raw } : {};
  if (!s.schemaVersion) s.schemaVersion = "1.0.0";
  if (!s.siteSettings) s.siteSettings = {};
  if (!s.navigation) {
    s.navigation = {
      utilityLinks: [],
      mainCategories: [],
      ctaButton: { label: "Get a Quote", href: "/custom-orders" },
      mobileQuickCta: { label: "Get a Quote", href: "/custom-orders" },
      footerColumns: []
    };
  }
  if (!Array.isArray(s.heroSlides)) s.heroSlides = [];
  if (!Array.isArray(s.mobilePromoCards)) s.mobilePromoCards = [];
  if (!s.homeSections) s.homeSections = {};
  if (!Array.isArray(s.categories)) s.categories = [];
  if (!Array.isArray(s.products)) s.products = [];
  if (!Array.isArray(s.clientLogos)) s.clientLogos = [];
  if (!Array.isArray(s.testimonials)) s.testimonials = [];
  if (!Array.isArray(s.faqs)) s.faqs = [];
  if (!s.pages) s.pages = {};
  if (!Array.isArray(s.mediaLibrary)) s.mediaLibrary = [];
  if (!s.updatedAt) s.updatedAt = new Date().toISOString();
  return unifyLinkedSnapshotFields(s);
}

async function fetchStaticCmsJson({ bypassHttpCache = false } = {}) {
  const url = resolvePath(STATIC_CMS_PATH);
  const res = await fetch(url, { cache: bypassHttpCache ? "no-store" : "default" });
  if (!res.ok) {
    throw new Error(`Failed to fetch static CMS JSON (${res.status}) from ${url}`);
  }
  const parsed = await res.json();
  return normalizeSnapshot(parsed);
}

async function fetchPhpCmsJson() {
  const url = resolvePath("php/cms.php");
  const res = await fetch(url, {
    credentials: "same-origin",
    cache: "no-store"
  });
  if (!res.ok) {
    throw new Error(`PHP CMS endpoint returned HTTP ${res.status}`);
  }
  const json = await res.json();
  if (!json || json.ok === false) {
    throw new Error(json?.error?.message || "Invalid PHP CMS response.");
  }
  return normalizeSnapshot(json.data);
}

async function fetchFirestoreCmsSnapshot() {
  const [db, sdk] = await Promise.all([getFirestoreDb(), loadFirebaseFirestoreSdk()]);
  const { collection, doc, getDoc, getDocs } = sdk;

  const emptyDocSnap = { exists: () => false, data: () => ({}) };
  const docRefs = SECTION_DOCS.map((id) => doc(db, "cms", id));
  const [
    siteSnap,
    homeSnap,
    catalogSnap,
    contentSnap,
    pagesSnap,
    mediaIndexSnap,
    mediaQuerySnap
  ] = await Promise.all([
    ...docRefs.map((ref) => getDoc(ref).catch(() => emptyDocSnap)),
    getDoc(doc(db, "cms", "media_index")).catch(() => emptyDocSnap),
    getDocs(collection(db, "media")).catch(() => null)
  ]);

  const hasMediaQuery = Boolean(mediaQuerySnap && !mediaQuerySnap.empty);
  const anySectionExists =
    siteSnap.exists() ||
    homeSnap.exists() ||
    catalogSnap.exists() ||
    contentSnap.exists() ||
    pagesSnap.exists() ||
    mediaIndexSnap.exists() ||
    hasMediaQuery;

  if (!anySectionExists) {
    return { seeded: false, snapshot: null };
  }

  const allSectionsExist =
    siteSnap.exists() &&
    homeSnap.exists() &&
    catalogSnap.exists() &&
    contentSnap.exists() &&
    pagesSnap.exists();

  let fallback = {};
  if (!allSectionsExist || !hasMediaQuery) {
    try {
      fallback = await fetchStaticCmsJson();
    } catch {
      fallback = {};
    }
  }

  const siteData = siteSnap.exists() ? siteSnap.data() || {} : {};
  const homeData = homeSnap.exists() ? homeSnap.data() || {} : {};
  const catalogData = catalogSnap.exists() ? catalogSnap.data() || {} : {};
  const contentData = contentSnap.exists() ? contentSnap.data() || {} : {};
  const pagesData = pagesSnap.exists() ? pagesSnap.data() || {} : {};
  const mediaIndexData = mediaIndexSnap.exists() ? mediaIndexSnap.data() || {} : {};

  const mediaByUrl = new Map();
  if (Array.isArray(fallback.mediaLibrary)) {
    for (const item of fallback.mediaLibrary) {
      if (item && item.url) mediaByUrl.set(item.url, item);
    }
  }
  if (Array.isArray(mediaIndexData.items)) {
    for (const item of mediaIndexData.items) {
      if (item && item.url) mediaByUrl.set(item.url, item);
    }
  }
  if (mediaQuerySnap) {
    mediaQuerySnap.forEach((docSnap) => {
      const item = docSnap.data();
      if (item && item.url) {
        mediaByUrl.set(item.url, { id: docSnap.id, ...item });
      }
    });
  }
  const mediaLibrary = Array.from(mediaByUrl.values());
  mediaLibrary.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));

  const timestamps = [
    siteData.updatedAt,
    homeData.updatedAt,
    catalogData.updatedAt,
    contentData.updatedAt,
    pagesData.updatedAt
  ]
    .filter(Boolean)
    .sort();
  const latestUpdatedAt = timestamps[timestamps.length - 1] || fallback.updatedAt || new Date().toISOString();

  const assembled = normalizeSnapshot({
    schemaVersion: siteData.schemaVersion || fallback.schemaVersion || "1.0.0",
    updatedAt: latestUpdatedAt,
    siteSettings: siteSnap.exists() && siteData.siteSettings ? siteData.siteSettings : fallback.siteSettings,
    navigation: siteSnap.exists() && siteData.navigation ? siteData.navigation : fallback.navigation,
    heroSlides: homeSnap.exists() && Array.isArray(homeData.heroSlides) ? homeData.heroSlides : fallback.heroSlides,
    mobilePromoCards:
      homeSnap.exists() && Array.isArray(homeData.mobilePromoCards)
        ? homeData.mobilePromoCards
        : fallback.mobilePromoCards,
    homeSections:
      homeSnap.exists() && homeData.homeSections ? homeData.homeSections : fallback.homeSections,
    categories:
      catalogSnap.exists() && Array.isArray(catalogData.categories)
        ? catalogData.categories
        : fallback.categories,
    products:
      catalogSnap.exists() && Array.isArray(catalogData.products)
        ? catalogData.products
        : fallback.products,
    clientLogos:
      contentSnap.exists() && Array.isArray(contentData.clientLogos)
        ? contentData.clientLogos
        : fallback.clientLogos,
    testimonials:
      contentSnap.exists() && Array.isArray(contentData.testimonials)
        ? contentData.testimonials
        : fallback.testimonials,
    faqs:
      contentSnap.exists() && Array.isArray(contentData.faqs) ? contentData.faqs : fallback.faqs,
    pages: pagesSnap.exists() && pagesData.pages ? pagesData.pages : fallback.pages,
    mediaLibrary: mediaLibrary.length > 0 ? mediaLibrary : fallback.mediaLibrary || []
  });

  return { seeded: true, snapshot: assembled };
}

/**
 * Loads the full normalized CMS snapshot.
 * Automatically routes to Firebase Firestore, PHP, or ./data/cms.json fallback.
 */
function withTimeout(promise, ms, message) {
  let timerId;
  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => reject(new Error(message)), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timerId));
}

function getSnapshotContentSignature(snap) {
  if (!snap || typeof snap !== "object") return "";
  try {
    return JSON.stringify({
      siteSettings: snap.siteSettings || {},
      navigation: snap.navigation || {},
      heroSlides: snap.heroSlides || [],
      mobilePromoCards: snap.mobilePromoCards || [],
      homeSections: snap.homeSections || {},
      categories: snap.categories || [],
      products: snap.products || [],
      clientLogos: snap.clientLogos || [],
      testimonials: snap.testimonials || [],
      faqs: snap.faqs || [],
      pages: snap.pages || {}
    });
  } catch {
    return String(snap.updatedAt || "");
  }
}

function scheduleBackgroundFirestoreSync(renderedSnapshot) {
  if (_bgSyncPromise || typeof window === "undefined") return;
  try {
    if (typeof sessionStorage !== "undefined") {
      const lastSync = Number(sessionStorage.getItem(BG_SYNC_STORAGE_KEY) || 0);
      if (lastSync && Date.now() - lastSync < BG_SYNC_COOLDOWN_MS) {
        return;
      }
      sessionStorage.setItem(BG_SYNC_STORAGE_KEY, String(Date.now()));
    }
  } catch {
    // Ignore sessionStorage errors
  }

  _bgSyncPromise = (async () => {
    try {
      const { seeded, snapshot } = await withTimeout(
        fetchFirestoreCmsSnapshot(),
        FIRESTORE_READ_TIMEOUT_MS,
        `Background Firestore sync timed out after ${FIRESTORE_READ_TIMEOUT_MS}ms`
      );
      if (seeded && snapshot) {
        updateStatus({
          mode: "firebase",
          firestoreSeeded: true,
          source: "firestore",
          label: "Firebase Live",
          updatedAt: snapshot.updatedAt,
          notice: null
        });
        writeLocalCache(snapshot, "firestore");
        if (getSnapshotContentSignature(snapshot) !== getSnapshotContentSignature(renderedSnapshot)) {
          window.__TS_CMS__ = snapshot;
          window.dispatchEvent(new CustomEvent("ts:cms-updated", { detail: { cms: snapshot } }));
        }
      }
    } catch {
      // Non-fatal: instant cache / data/cms.json remains active
    } finally {
      _bgSyncPromise = null;
    }
  })();
}

export async function getCmsSnapshot({ forceRefresh = false } = {}) {
  const mode = getEffectiveBackendMode();

  if (!forceRefresh) {
    const cached = readLocalCache();
    if (cached) {
      if (mode === "firebase") {
        setTimeout(() => scheduleBackgroundFirestoreSync(cached), 50);
      }
      return cached;
    }

    if (mode === "firebase" || mode === "static") {
      const fastSnap = await fetchStaticCmsJson({ bypassHttpCache: false });
      updateStatus({
        mode: mode === "firebase" ? "firebase" : "static",
        firestoreSeeded: mode === "firebase" ? null : null,
        source: "static_json",
        label: mode === "firebase" ? "Firebase Fast Boot" : "Static Fallback (data/cms.json)",
        updatedAt: fastSnap.updatedAt,
        notice: null
      });
      writeLocalCache(fastSnap, "static_json");
      if (mode === "firebase") {
        setTimeout(() => scheduleBackgroundFirestoreSync(fastSnap), 50);
      }
      return fastSnap;
    }
  }

  if (mode === "firebase") {
    try {
      const { seeded, snapshot } = await withTimeout(
        fetchFirestoreCmsSnapshot(),
        FIRESTORE_READ_TIMEOUT_MS,
        `Firestore read timed out after ${FIRESTORE_READ_TIMEOUT_MS}ms`
      );
      if (seeded && snapshot) {
        updateStatus({
          mode: "firebase",
          firestoreSeeded: true,
          source: "firestore",
          label: "Firebase Live",
          updatedAt: snapshot.updatedAt,
          notice: null
        });
        writeLocalCache(snapshot, "firestore");
        return snapshot;
      }
      console.info(
        "[Thread & Stitch CMS] Firestore has no CMS docs yet; serving ./data/cms.json until first save/seed."
      );
      const fallback = await fetchStaticCmsJson({ bypassHttpCache: true });
      updateStatus({
        mode: "firebase",
        firestoreSeeded: false,
        source: "static_json",
        label: "Firebase Connected (Unseeded — Using data/cms.json)",
        updatedAt: fallback.updatedAt,
        notice: "Firestore is connected. Any save in Admin or Visual Editor will publish live to Firestore."
      });
      writeLocalCache(fallback, "static_json");
      return fallback;
    } catch (err) {
      console.warn(
        "[Thread & Stitch CMS] Firestore read failed; falling back to ./data/cms.json.",
        err
      );
      const fallback = await fetchStaticCmsJson({ bypassHttpCache: false });
      updateStatus({
        mode: "static",
        firestoreSeeded: null,
        source: "static_json",
        label: "Static Fallback (data/cms.json)",
        updatedAt: fallback.updatedAt,
        notice: err?.message || "Firestore unavailable; serving static data/cms.json."
      });
      return fallback;
    }
  }

  if (mode === "php") {
    try {
      const phpSnapshot = await fetchPhpCmsJson();
      updateStatus({
        mode: "php",
        firestoreSeeded: null,
        source: "php",
        label: "PHP Mode",
        updatedAt: phpSnapshot.updatedAt,
        notice: null
      });
      writeLocalCache(phpSnapshot);
      return phpSnapshot;
    } catch (err) {
      console.warn("[Thread & Stitch CMS] PHP read failed; falling back to ./data/cms.json.", err);
      const fallback = await fetchStaticCmsJson();
      updateStatus({
        mode: "static",
        firestoreSeeded: null,
        source: "static_json",
        label: "Static Fallback (data/cms.json)",
        updatedAt: fallback.updatedAt,
        notice: err?.message || "PHP endpoint unavailable."
      });
      writeLocalCache(fallback);
      return fallback;
    }
  }

  const staticSnapshot = await fetchStaticCmsJson();
  updateStatus({
    mode: "static",
    firestoreSeeded: null,
    source: "static_json",
    label: "Static Fallback (data/cms.json)",
    updatedAt: staticSnapshot.updatedAt,
    notice: null
  });
  writeLocalCache(staticSnapshot);
  return staticSnapshot;
}

function buildSectionDocPayload(docId, snapshot, nowIso) {
  switch (docId) {
    case "site":
      return stripUndefined({
        schemaVersion: snapshot.schemaVersion || "1.0.0",
        siteSettings: snapshot.siteSettings || {},
        navigation: snapshot.navigation || {},
        updatedAt: nowIso
      });
    case "home":
      return stripUndefined({
        heroSlides: snapshot.heroSlides || [],
        mobilePromoCards: snapshot.mobilePromoCards || [],
        homeSections: snapshot.homeSections || {},
        updatedAt: nowIso
      });
    case "catalog":
      return stripUndefined({
        categories: snapshot.categories || [],
        products: snapshot.products || [],
        updatedAt: nowIso
      });
    case "content":
      return stripUndefined({
        clientLogos: snapshot.clientLogos || [],
        testimonials: snapshot.testimonials || [],
        faqs: snapshot.faqs || [],
        updatedAt: nowIso
      });
    case "pages":
      return stripUndefined({
        pages: snapshot.pages || {},
        updatedAt: nowIso
      });
    default:
      throw new Error(`Unknown CMS section document: ${docId}`);
  }
}

/**
 * Saves a CMS section to Firestore (or PHP backend).
 *
 * `sectionKey` accepts either:
 * - Firestore document keys: "site" | "home" | "catalog" | "content" | "pages"
 * - Snapshot property keys: "siteSettings" | "navigation" | "heroSlides" |
 *   "mobilePromoCards" | "homeSections" | "categories" | "products" |
 *   "clientLogos" | "testimonials" | "faqs" | "pages"
 */
export async function saveCmsSection(sectionKey, payload) {
  const mode = getEffectiveBackendMode();
  const nowIso = new Date().toISOString();

  if (mode === "php") {
    const res = await fetch(resolvePath("php/cms.php"), {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section: sectionKey, data: payload })
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.ok) {
      throw new Error(json?.error?.message || `Failed to save section "${sectionKey}" via PHP.`);
    }
    invalidateCmsCache();
    return normalizeSnapshot(json.data);
  }

  if (mode !== "firebase") {
    throw new Error(
      "Cannot save CMS changes in Static Fallback mode. Configure Firebase in assets/js/firebase-config.js or switch BACKEND_MODE to \"php\"."
    );
  }

  const [db, sdk] = await Promise.all([getFirestoreDb(), loadFirebaseFirestoreSdk()]);
  const { doc, setDoc } = sdk;

  const wrapFirestoreWriteError = (err) => {
    const code = String(err?.code || "");
    const msg = String(err?.message || "");
    if (
      code.includes("permission-denied") ||
      msg.toLowerCase().includes("missing or insufficient permissions")
    ) {
      const wrapped = new Error(
        "Firestore Permission Denied: Publish firebase/firestore.rules in Firebase Console -> Firestore -> Security tab."
      );
      wrapped.code = "permission-denied";
      throw wrapped;
    }
    throw err;
  };

  if (SECTION_DOCS.includes(sectionKey)) {
    const cleanPayload = stripUndefined({ ...(payload || {}), updatedAt: nowIso });
    try {
      await withTimeout(
        setDoc(doc(db, "cms", sectionKey), cleanPayload, { merge: true }),
        8000,
        "Firestore save timed out. Please check Firebase Console -> Firestore Database -> Security Rules."
      );
    } catch (err) {
      wrapFirestoreWriteError(err);
    }
    invalidateCmsCache();
    return getCmsSnapshot({ forceRefresh: true });
  }

  if (Object.prototype.hasOwnProperty.call(PROPERTY_TO_DOC, sectionKey)) {
    const docId = PROPERTY_TO_DOC[sectionKey];
    const cleanField = stripUndefined({
      [sectionKey]: payload,
      updatedAt: nowIso
    });
    try {
      await withTimeout(
        setDoc(doc(db, "cms", docId), cleanField, { merge: true }),
        8000,
        "Firestore save timed out. Please check Firebase Console -> Firestore Database -> Security Rules."
      );
    } catch (err) {
      wrapFirestoreWriteError(err);
    }
    invalidateCmsCache();
    return getCmsSnapshot({ forceRefresh: true });
  }

  throw new Error(`Unsupported CMS section key: "${sectionKey}"`);
}

/**
 * Saves an entire CmsSnapshot across all 5 Firestore `cms/*` documents
 * (plus `media/*` if requested) or via PHP `cms.php`.
 */
export async function saveFullCmsSnapshot(snapshot, { syncMedia = false } = {}) {
  const normalized = normalizeSnapshot(snapshot);
  const mode = getEffectiveBackendMode();
  const nowIso = new Date().toISOString();
  normalized.updatedAt = nowIso;

  if (mode === "php") {
    const res = await fetch(resolvePath("php/cms.php"), {
      method: "PUT",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(normalized)
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.ok) {
      throw new Error(json?.error?.message || "Failed to save CMS snapshot via PHP.");
    }
    invalidateCmsCache();
    return normalizeSnapshot(json.data);
  }

  if (mode !== "firebase") {
    throw new Error(
      "Cannot save CMS snapshot in Static Fallback mode. Configure Firebase first."
    );
  }

  const [db, sdk] = await Promise.all([getFirestoreDb(), loadFirebaseFirestoreSdk()]);
  const { doc, writeBatch } = sdk;

  const ops = SECTION_DOCS.map((docId) => ({
    ref: doc(db, "cms", docId),
    data: buildSectionDocPayload(docId, normalized, nowIso)
  }));

  if (syncMedia && Array.isArray(normalized.mediaLibrary)) {
    for (const asset of normalized.mediaLibrary) {
      if (asset && asset.id) {
        ops.push({
          ref: doc(db, "media", asset.id),
          data: stripUndefined(asset)
        });
      }
    }
  }

  const CHUNK_SIZE = 400;
  for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
    const batch = writeBatch(db);
    const slice = ops.slice(i, i + CHUNK_SIZE);
    for (const op of slice) {
      batch.set(op.ref, op.data);
    }
    await batch.commit();
  }

  invalidateCmsCache();
  return getCmsSnapshot({ forceRefresh: true });
}

function guessMimeTypeFromUrl(url) {
  const clean = String(url || "").split("?")[0].split("#")[0].toLowerCase();
  if (clean.endsWith(".webp")) return "image/webp";
  if (clean.endsWith(".png")) return "image/png";
  if (clean.endsWith(".svg")) return "image/svg+xml";
  if (clean.endsWith(".gif")) return "image/gif";
  if (clean.endsWith(".ico")) return "image/x-icon";
  return "image/jpeg";
}

function buildAltFromFilename(filename) {
  return String(filename || "image")
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function collectSeedMediaAssets(snapshot, nowIso) {
  const existingAssets = Array.isArray(snapshot.mediaLibrary) ? [...snapshot.mediaLibrary] : [];
  const existingUrls = new Set(existingAssets.map((a) => a && a.url).filter(Boolean));
  const referencedUrls = new Set();

  const walk = (value) => {
    if (typeof value === "string") {
      if (value.startsWith("/images/")) {
        referencedUrls.add(value);
      }
      return;
    }
    if (Array.isArray(value)) {
      for (const item of value) walk(item);
      return;
    }
    if (value && typeof value === "object") {
      for (const [key, val] of Object.entries(value)) {
        if (val === snapshot.mediaLibrary && key === "mediaLibrary") continue;
        walk(val);
      }
    }
  };

  for (const [key, val] of Object.entries(snapshot || {})) {
    if (key === "mediaLibrary") continue;
    walk(val);
  }

  const autoAssets = [];
  for (const url of referencedUrls) {
    if (existingUrls.has(url)) continue;
    existingUrls.add(url);
    const filename = url.split("?")[0].split("/").pop() || "image.jpg";
    const idSlug = url
      .replace(/^\/images\//, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    autoAssets.push({
      id: `media-seed-${idSlug || makeId("auto")}`,
      url,
      filename,
      sourceType: "seed",
      mimeType: guessMimeTypeFromUrl(url),
      alt: buildAltFromFilename(filename),
      createdAt: nowIso
    });
  }

  return [...existingAssets, ...autoAssets];
}

/**
 * One-click seed utility for /admin: fetches canonical ./data/cms.json
 * and batch-writes `cms/{site,home,catalog,content,pages,meta}` + all `media/{id}` docs
 * (auto-registering any referenced `/images/...` URLs not yet listed in `mediaLibrary`).
 */
export async function seedFirestoreFromJson({ seededBy = "admin", onProgress } = {}) {
  if (!isFirebaseConfigured()) {
    throw new Error(
      "Firebase is not configured yet. Paste FIREBASE_CONFIG into assets/js/firebase-config.js first."
    );
  }

  const report = (step, total, message) => {
    if (typeof onProgress === "function") {
      onProgress({ step, total, message });
    }
  };

  report(1, 4, "Loading canonical ./data/cms.json...");
  const snapshot = await fetchStaticCmsJson();
  const nowIso = new Date().toISOString();

  const [db, sdk] = await Promise.all([getFirestoreDb(), loadFirebaseFirestoreSdk()]);
  const { doc, writeBatch } = sdk;

  const ops = [
    ...SECTION_DOCS.map((docId) => ({
      ref: doc(db, "cms", docId),
      data: buildSectionDocPayload(docId, snapshot, nowIso)
    })),
    {
      ref: doc(db, "cms", "meta"),
      data: {
        schemaVersion: snapshot.schemaVersion || "1.0.0",
        seededAt: nowIso,
        seededBy: String(seededBy || "admin"),
        updatedAt: nowIso
      }
    }
  ];

  const mediaAssets = collectSeedMediaAssets(snapshot, nowIso);
  for (const asset of mediaAssets) {
    const id = asset.id || makeId("media");
    ops.push({
      ref: doc(db, "media", id),
      data: stripUndefined({
        ...asset,
        id,
        createdAt: asset.createdAt || nowIso
      })
    });
  }

  const CHUNK_SIZE = 400;
  const totalChunks = Math.ceil(ops.length / CHUNK_SIZE);
  report(2, 4, `Writing ${ops.length} documents to Cloud Firestore...`);

  for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
    const chunkNum = Math.floor(i / CHUNK_SIZE) + 1;
    const batch = writeBatch(db);
    const slice = ops.slice(i, i + CHUNK_SIZE);
    for (const op of slice) {
      batch.set(op.ref, op.data);
    }
    await batch.commit();
    report(
      2 + chunkNum / Math.max(1, totalChunks),
      4,
      `Committed batch ${chunkNum} of ${totalChunks}...`
    );
  }

  invalidateCmsCache();
  updateStatus({ firestoreSeeded: true, source: "firestore", label: "Firebase Live", updatedAt: nowIso });
  report(4, 4, `Seeded ${SECTION_DOCS.length} CMS sections and ${mediaAssets.length} media assets.`);

  return {
    ok: true,
    sectionsWritten: SECTION_DOCS.length,
    mediaCount: mediaAssets.length,
    updatedAt: nowIso
  };
}

// ---------------------------------------------------------------------------
// Inquiries, Bulk Quotes & Checkout Orders API
// ---------------------------------------------------------------------------

function buildInquiryReferenceNumber(type) {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  const prefix = type === "quote" ? "TSQ" : type === "order" ? "TSO" : "TSC";
  return `${prefix}-${y}${m}${d}-${rand}`;
}

function buildInquiryWhatsAppMessage(record, brandName) {
  if (record.type === "quote") {
    return [
      `Hi ${brandName}, I submitted Quote Request ${record.referenceNumber}:`,
      `Name: ${record.name}`,
      `Mobile: ${record.phone}`,
      record.category ? `Category: ${record.category}` : "",
      record.garmentStyle ? `Garment: ${record.garmentStyle}` : "",
      record.printMethod ? `Print Method: ${record.printMethod}` : "",
      record.quantity
        ? `Quantity: ${record.quantity} pcs`
        : record.quantityRange
        ? `Quantity: ${record.quantityRange}`
        : "",
      record.deliveryCity ? `City: ${record.deliveryCity}` : "",
      record.estimate
        ? `Est. Range: Rs. ${record.estimate.totalLowLkr.toLocaleString("en-LK")} - Rs. ${record.estimate.totalHighLkr.toLocaleString("en-LK")}`
        : "",
      record.message ? `Notes: ${record.message}` : ""
    ]
      .filter(Boolean)
      .join("\n");
  }

  if (record.type === "order") {
    const itemLines = Array.isArray(record.items)
      ? record.items.map(
          (item) =>
            `- ${item.title || item.slug} (${item.color || "Standard"} / ${item.size || "Free"}) x${item.quantity || 1}`
        )
      : [];
    return [
      `Hi ${brandName}, I placed Order ${record.referenceNumber}:`,
      `Name: ${record.name}`,
      `Mobile: ${record.phone}`,
      record.paymentMethod ? `Payment: ${record.paymentMethod}` : "",
      record.district ? `District: ${record.district}` : "",
      record.city ? `City: ${record.city}` : "",
      record.address ? `Address: ${record.address}` : "",
      ...itemLines,
      record.grandTotalLkr !== undefined
        ? `Grand Total: Rs. ${Number(record.grandTotalLkr).toLocaleString("en-LK")}`
        : "",
      record.message ? `Notes: ${record.message}` : ""
    ]
      .filter(Boolean)
      .join("\n");
  }

  return [
    `Hi ${brandName}, I sent Inquiry ${record.referenceNumber}:`,
    `Name: ${record.name}`,
    `Mobile: ${record.phone}`,
    record.topic ? `Topic: ${record.topic}` : "",
    record.orderId ? `Order Ref: ${record.orderId}` : "",
    `Message: ${record.message}`
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Submits a storefront quote, contact inquiry, or checkout order.
 * Validates Sri Lanka mobile number, computes LKR quote estimate if applicable,
 * builds a WhatsApp summary URL, and writes to Firestore `inquiries/{id}` (or PHP).
 */
export async function submitInquiry(input = {}) {
  const type = input.type || "contact";
  if (!["quote", "contact", "order"].includes(type)) {
    throw new Error(`Invalid inquiry type: "${type}"`);
  }

  const name = String(input.name || "").trim();
  if (name.length < 2 || name.length > 120) {
    throw new Error("Please enter your name (2 to 120 characters).");
  }

  const rawPhone = String(input.phone || "").trim();
  if (!isValidSriLankaMobile(rawPhone)) {
    throw new Error("Please enter a valid Sri Lankan mobile number (e.g., 074 113 4881).");
  }
  const normalizedPhone = normalizeSriLankaPhone(rawPhone);

  let siteSettings = {};
  try {
    const cms = await getCmsSnapshot();
    siteSettings = cms.siteSettings || {};
  } catch {
    // Non-fatal
  }

  const mode = getEffectiveBackendMode();

  if (mode === "php") {
    const res = await fetch(resolvePath("php/inquiries.php"), {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...input, type, name, phone: normalizedPhone })
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.ok) {
      throw new Error(json?.error?.message || "Failed to submit inquiry via PHP.");
    }
    return json.data;
  }

  const nowIso = new Date().toISOString();
  const id = makeId("inq");
  const referenceNumber = buildInquiryReferenceNumber(type);
  const waIntl = siteSettings.whatsappInternational || "94741134881";
  const brandName = siteSettings.brandName || "Thread & Stitch";

  const estimate =
    type === "quote"
      ? estimateQuotePricing({
          garmentStyle: input.garmentStyle || input.category,
          printMethod: input.printMethod,
          placements: input.placements,
          quantity: input.quantity
        })
      : undefined;

  const message = String(input.message || "").trim();

  const record = stripUndefined({
    id,
    referenceNumber,
    type,
    status: "NEW",
    name,
    phone: normalizedPhone,
    email: input.email ? String(input.email).trim() : undefined,
    company: input.company ? String(input.company).trim() : undefined,
    topic: input.topic ? String(input.topic).trim() : undefined,
    orderId: input.orderId ? String(input.orderId).trim() : undefined,
    category: input.category ? String(input.category).trim() : undefined,
    garmentStyle: input.garmentStyle ? String(input.garmentStyle).trim() : undefined,
    printMethod: input.printMethod ? String(input.printMethod).trim() : undefined,
    placements:
      Array.isArray(input.placements) && input.placements.length > 0 ? input.placements : undefined,
    quantity: input.quantity !== undefined ? Number(input.quantity) : undefined,
    quantityRange: input.quantityRange ? String(input.quantityRange).trim() : undefined,
    productSlug: input.productSlug ? String(input.productSlug).trim() : undefined,
    targetDate: input.targetDate ? String(input.targetDate).trim() : undefined,
    deliveryCity: input.deliveryCity ? String(input.deliveryCity).trim() : undefined,
    needsDesignHelp:
      input.needsDesignHelp !== undefined ? Boolean(input.needsDesignHelp) : undefined,
    artworkUrl: input.artworkUrl ? String(input.artworkUrl).trim() : undefined,
    sizeBreakdown: input.sizeBreakdown || undefined,
    estimate,
    items: Array.isArray(input.items) ? input.items : undefined,
    subtotalLkr: input.subtotalLkr !== undefined ? Number(input.subtotalLkr) : undefined,
    deliveryFeeLkr: input.deliveryFeeLkr !== undefined ? Number(input.deliveryFeeLkr) : undefined,
    grandTotalLkr: input.grandTotalLkr !== undefined ? Number(input.grandTotalLkr) : undefined,
    district: input.district ? String(input.district).trim() : undefined,
    city: input.city ? String(input.city).trim() : undefined,
    address: input.address ? String(input.address).trim() : undefined,
    paymentMethod: input.paymentMethod ? String(input.paymentMethod).trim() : undefined,
    message:
      message ||
      (type === "order"
        ? `Checkout order ${referenceNumber} (${input.paymentMethod || "cod"})`
        : ""),
    createdAt: nowIso,
    updatedAt: nowIso
  });

  record.whatsappSummaryUrl = buildWhatsAppUrl(
    buildInquiryWhatsAppMessage(record, brandName),
    waIntl
  );

  if (mode === "firebase") {
    const [db, sdk] = await Promise.all([getFirestoreDb(), loadFirebaseFirestoreSdk()]);
    const { doc, setDoc } = sdk;
    await setDoc(doc(db, "inquiries", id), record);
    return record;
  }

  // Static preview fallback: persist locally in browser so UX + WhatsApp handoff work cleanly
  try {
    if (typeof localStorage !== "undefined") {
      const existing = JSON.parse(localStorage.getItem("ts_local_inquiries_v1") || "[]");
      existing.unshift(record);
      localStorage.setItem("ts_local_inquiries_v1", JSON.stringify(existing.slice(0, 50)));
    }
  } catch {
    // Ignore storage errors
  }

  return { ...record, persistedMode: "local_preview" };
}

function filterAndSortInquiries(items, filters = {}) {
  let out = Array.isArray(items) ? [...items] : [];
  if (filters.type) {
    out = out.filter((i) => i.type === filters.type);
  }
  if (filters.status) {
    out = out.filter((i) => i.status === filters.status);
  }
  if (filters.q) {
    const needle = String(filters.q).toLowerCase().trim();
    out = out.filter(
      (i) =>
        String(i.referenceNumber || "").toLowerCase().includes(needle) ||
        String(i.name || "").toLowerCase().includes(needle) ||
        String(i.phone || "").toLowerCase().includes(needle) ||
        String(i.email || "").toLowerCase().includes(needle) ||
        String(i.company || "").toLowerCase().includes(needle) ||
        String(i.message || "").toLowerCase().includes(needle)
    );
  }
  return out.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
}

/**
 * Lists inquiries/quotes/orders (requires Admin auth in Firebase & PHP modes).
 */
export async function listInquiries(filters = {}) {
  const mode = getEffectiveBackendMode();

  if (mode === "php") {
    const qs = new URLSearchParams();
    if (filters.type) qs.set("type", filters.type);
    if (filters.status) qs.set("status", filters.status);
    if (filters.q) qs.set("q", filters.q);
    const queryStr = qs.toString();
    const res = await fetch(resolvePath(`php/inquiries.php${queryStr ? `?${queryStr}` : ""}`), {
      credentials: "same-origin",
      cache: "no-store"
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.ok) {
      throw new Error(json?.error?.message || "Failed to load inquiries via PHP.");
    }
    return filterAndSortInquiries(json.data, filters);
  }

  if (mode === "firebase") {
    const [db, sdk] = await Promise.all([getFirestoreDb(), loadFirebaseFirestoreSdk()]);
    const { collection, getDocs } = sdk;
    const snap = await getDocs(collection(db, "inquiries"));
    const rows = [];
    snap.forEach((d) => rows.push({ id: d.id, ...d.data() }));
    return filterAndSortInquiries(rows, filters);
  }

  try {
    if (typeof localStorage !== "undefined") {
      const localRows = JSON.parse(localStorage.getItem("ts_local_inquiries_v1") || "[]");
      return filterAndSortInquiries(localRows, filters);
    }
  } catch {
    // Ignore
  }
  return [];
}

/**
 * Updates inquiry status or adminNotes (requires Admin auth).
 */
export async function updateInquiry(id, patch = {}) {
  if (!id) throw new Error("Inquiry ID is required.");
  const mode = getEffectiveBackendMode();
  const nowIso = new Date().toISOString();

  if (mode === "php") {
    const res = await fetch(resolvePath("php/inquiries.php"), {
      method: "PATCH",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch })
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.ok) {
      throw new Error(json?.error?.message || "Failed to update inquiry via PHP.");
    }
    return json.data;
  }

  if (mode === "firebase") {
    const [db, sdk] = await Promise.all([getFirestoreDb(), loadFirebaseFirestoreSdk()]);
    const { doc, getDoc, updateDoc } = sdk;
    const ref = doc(db, "inquiries", id);
    const updateData = stripUndefined({
      ...(patch.status ? { status: patch.status } : {}),
      ...(patch.adminNotes !== undefined ? { adminNotes: String(patch.adminNotes) } : {}),
      updatedAt: nowIso
    });
    await updateDoc(ref, updateData);
    const updatedSnap = await getDoc(ref);
    return updatedSnap.exists() ? { id: updatedSnap.id, ...updatedSnap.data() } : null;
  }

  throw new Error("Cannot update inquiries in Static Fallback mode.");
}

/**
 * Deletes an inquiry record by ID (requires Admin auth).
 */
export async function deleteInquiry(id) {
  if (!id) throw new Error("Inquiry ID is required.");
  const mode = getEffectiveBackendMode();

  if (mode === "php") {
    const res = await fetch(resolvePath(`php/inquiries.php?id=${encodeURIComponent(id)}`), {
      method: "DELETE",
      credentials: "same-origin"
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.ok) {
      throw new Error(json?.error?.message || "Failed to delete inquiry via PHP.");
    }
    return json.data;
  }

  if (mode === "firebase") {
    const [db, sdk] = await Promise.all([getFirestoreDb(), loadFirebaseFirestoreSdk()]);
    const { deleteDoc, doc } = sdk;
    await deleteDoc(doc(db, "inquiries", id));
    return { id, deleted: true };
  }

  throw new Error("Cannot delete inquiries in Static Fallback mode.");
}

// ---------------------------------------------------------------------------
// Media Library, Spark-Safe Compression & Reference Unlinking
// ---------------------------------------------------------------------------

/**
 * Finds all CMS field locations referencing `targetUrl`.
 */
export function findMediaReferences(cms, targetUrl) {
  const refs = [];
  if (!cms || !targetUrl) return refs;

  if (cms.siteSettings?.logoImageUrl === targetUrl) refs.push("siteSettings.logoImageUrl");
  if (cms.siteSettings?.faviconUrl === targetUrl) refs.push("siteSettings.faviconUrl");
  if (cms.siteSettings?.seoDefaults?.ogImageUrl === targetUrl) {
    refs.push("siteSettings.seoDefaults.ogImageUrl");
  }

  for (const slide of cms.heroSlides || []) {
    if (slide.imageUrl === targetUrl) refs.push(`heroSlides:${slide.id}`);
  }
  for (const card of cms.mobilePromoCards || []) {
    if (card.imageUrl === targetUrl) refs.push(`mobilePromoCards:${card.id}`);
  }

  if (cms.homeSections?.welcomeAbout?.imageUrl === targetUrl) {
    refs.push("homeSections.welcomeAbout.imageUrl");
  }
  if (cms.homeSections?.welcomeAbout?.primaryImageUrl === targetUrl) {
    refs.push("homeSections.welcomeAbout.primaryImageUrl");
  }
  if (cms.homeSections?.welcomeAbout?.secondaryImageUrl === targetUrl) {
    refs.push("homeSections.welcomeAbout.secondaryImageUrl");
  }
  if (cms.homeSections?.midPageCtaBanner?.backgroundImageUrl === targetUrl) {
    refs.push("homeSections.midPageCtaBanner.backgroundImageUrl");
  }
  if (cms.homeSections?.quoteBanner?.backgroundImageUrl === targetUrl) {
    refs.push("homeSections.quoteBanner.backgroundImageUrl");
  }

  for (const cat of cms.categories || []) {
    if (cat.imageUrl === targetUrl) refs.push(`categories:${cat.slug}`);
  }
  for (const prod of cms.products || []) {
    if (prod.imageUrl === targetUrl) refs.push(`products:${prod.slug}.imageUrl`);
    if (Array.isArray(prod.galleryImages) && prod.galleryImages.includes(targetUrl)) {
      refs.push(`products:${prod.slug}.galleryImages`);
    }
    if (Array.isArray(prod.colors)) {
      prod.colors.forEach((color, idx) => {
        if (color && color.imageUrl === targetUrl) {
          refs.push(`products:${prod.slug}.colors[${idx}].imageUrl`);
        }
      });
    }
  }
  for (const client of cms.clientLogos || []) {
    if (client.imageUrl === targetUrl) refs.push(`clientLogos:${client.id}`);
  }
  for (const test of cms.testimonials || []) {
    if (test.avatarUrl === targetUrl) refs.push(`testimonials:${test.id}`);
  }

  const pageKeys = ["about", "contact", "customOrders", "getAQuote", "faq", "gallery"];
  for (const pk of pageKeys) {
    if (cms.pages?.[pk]?.bannerImageUrl === targetUrl) {
      refs.push(`pages.${pk}.bannerImageUrl`);
    }
  }

  for (const item of cms.pages?.gallery?.items || []) {
    if (item.imageUrl === targetUrl) refs.push(`pages.gallery.items:${item.id}`);
  }

  return refs;
}

function unlinkMediaInSnapshot(cms, targetUrl) {
  const unlinked = [];
  const touchedDocs = new Set();
  if (!cms || !targetUrl) return { unlinked, touchedDocs };

  if (cms.siteSettings?.logoImageUrl === targetUrl) {
    cms.siteSettings.logoImageUrl = "";
    unlinked.push("siteSettings.logoImageUrl");
    touchedDocs.add("site");
  }
  if (cms.siteSettings?.faviconUrl === targetUrl) {
    cms.siteSettings.faviconUrl = "";
    unlinked.push("siteSettings.faviconUrl");
    touchedDocs.add("site");
  }
  if (cms.siteSettings?.seoDefaults?.ogImageUrl === targetUrl) {
    cms.siteSettings.seoDefaults.ogImageUrl = "";
    unlinked.push("siteSettings.seoDefaults.ogImageUrl");
    touchedDocs.add("site");
  }

  for (const slide of cms.heroSlides || []) {
    if (slide.imageUrl === targetUrl) {
      slide.imageUrl = "";
      unlinked.push(`heroSlides:${slide.id}`);
      touchedDocs.add("home");
    }
  }
  for (const card of cms.mobilePromoCards || []) {
    if (card.imageUrl === targetUrl) {
      card.imageUrl = "";
      unlinked.push(`mobilePromoCards:${card.id}`);
      touchedDocs.add("home");
    }
  }

  if (cms.homeSections?.welcomeAbout?.imageUrl === targetUrl) {
    cms.homeSections.welcomeAbout.imageUrl = "";
    unlinked.push("homeSections.welcomeAbout.imageUrl");
    touchedDocs.add("home");
  }
  if (cms.homeSections?.welcomeAbout?.primaryImageUrl === targetUrl) {
    cms.homeSections.welcomeAbout.primaryImageUrl = "";
    unlinked.push("homeSections.welcomeAbout.primaryImageUrl");
    touchedDocs.add("home");
  }
  if (cms.homeSections?.welcomeAbout?.secondaryImageUrl === targetUrl) {
    cms.homeSections.welcomeAbout.secondaryImageUrl = "";
    unlinked.push("homeSections.welcomeAbout.secondaryImageUrl");
    touchedDocs.add("home");
  }
  if (cms.homeSections?.midPageCtaBanner?.backgroundImageUrl === targetUrl) {
    cms.homeSections.midPageCtaBanner.backgroundImageUrl = "";
    unlinked.push("homeSections.midPageCtaBanner.backgroundImageUrl");
    touchedDocs.add("home");
  }
  if (cms.homeSections?.quoteBanner?.backgroundImageUrl === targetUrl) {
    cms.homeSections.quoteBanner.backgroundImageUrl = "";
    unlinked.push("homeSections.quoteBanner.backgroundImageUrl");
    touchedDocs.add("home");
  }

  for (const cat of cms.categories || []) {
    if (cat.imageUrl === targetUrl) {
      cat.imageUrl = "";
      unlinked.push(`categories:${cat.slug}`);
      touchedDocs.add("catalog");
    }
  }
  for (const prod of cms.products || []) {
    if (prod.imageUrl === targetUrl) {
      prod.imageUrl = "";
      unlinked.push(`products:${prod.slug}.imageUrl`);
      touchedDocs.add("catalog");
    }
    if (Array.isArray(prod.galleryImages) && prod.galleryImages.includes(targetUrl)) {
      prod.galleryImages = prod.galleryImages.filter((u) => u !== targetUrl);
      unlinked.push(`products:${prod.slug}.galleryImages`);
      touchedDocs.add("catalog");
    }
    if (Array.isArray(prod.colors)) {
      prod.colors.forEach((color, idx) => {
        if (color && color.imageUrl === targetUrl) {
          color.imageUrl = "";
          unlinked.push(`products:${prod.slug}.colors[${idx}].imageUrl`);
          touchedDocs.add("catalog");
        }
      });
    }
  }

  for (const client of cms.clientLogos || []) {
    if (client.imageUrl === targetUrl) {
      client.imageUrl = "";
      unlinked.push(`clientLogos:${client.id}`);
      touchedDocs.add("content");
    }
  }
  for (const test of cms.testimonials || []) {
    if (test.avatarUrl === targetUrl) {
      test.avatarUrl = "";
      unlinked.push(`testimonials:${test.id}`);
      touchedDocs.add("content");
    }
  }

  const pageKeys = ["about", "contact", "customOrders", "getAQuote", "faq", "gallery"];
  for (const pk of pageKeys) {
    if (cms.pages?.[pk]?.bannerImageUrl === targetUrl) {
      cms.pages[pk].bannerImageUrl = "";
      unlinked.push(`pages.${pk}.bannerImageUrl`);
      touchedDocs.add("pages");
    }
  }
  for (const item of cms.pages?.gallery?.items || []) {
    if (item.imageUrl === targetUrl) {
      item.imageUrl = "";
      unlinked.push(`pages.gallery.items:${item.id}`);
      touchedDocs.add("pages");
    }
  }

  return { unlinked, touchedDocs };
}

/**
 * Lists all media assets enriched with `usedIn` references.
 */
export async function listMediaAssets({ forceRefresh = false } = {}) {
  const cms = await getCmsSnapshot({ forceRefresh });
  return (cms.mediaLibrary || [])
    .map((asset) => ({
      ...asset,
      usedIn: findMediaReferences(cms, asset.url)
    }))
    .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
}

function dataUrlByteSize(dataUrl) {
  return new TextEncoder().encode(dataUrl).length;
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not decode image for compression."));
    img.src = src;
  });
}

/**
 * Compresses a browser File into a <= 250 KB WebP (or JPEG fallback) Data-URL
 * using HTML5 Canvas so uploads work on Firebase Spark free tier without Storage.
 */
export async function compressImageToDataUrl(
  file,
  { maxEdge = 1200, maxBytes = MAX_SPARK_DATA_URL_BYTES, initialQuality = 0.82 } = {}
) {
  if (typeof document === "undefined") {
    throw new Error("Canvas image compression requires a browser environment.");
  }

  if (file.type === "image/svg+xml") {
    const rawDataUrl = await readFileAsDataUrl(file);
    const sizeBytes = dataUrlByteSize(rawDataUrl);
    if (sizeBytes > maxBytes) {
      throw new Error("SVG exceeds the 250 KB Firestore document limit. Optimize the SVG or host externally.");
    }
    return { dataUrl: rawDataUrl, mimeType: "image/svg+xml", width: 0, height: 0, sizeBytes };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const srcW = img.naturalWidth || img.width || 800;
    const srcH = img.naturalHeight || img.height || 800;

    let scale = Math.min(1, maxEdge / Math.max(srcW, srcH));
    let targetW = Math.max(1, Math.round(srcW * scale));
    let targetH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D context is not available.");
    }

    const encodeAt = (w, h, mime, quality) => {
      canvas.width = w;
      canvas.height = h;
      ctx.clearRect(0, 0, w, h);
      if (mime === "image/jpeg") {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(img, 0, 0, w, h);
      return canvas.toDataURL(mime, quality);
    };

    const probeWebp = encodeAt(4, 4, "image/webp", 0.8);
    const preferredMime = probeWebp.startsWith("data:image/webp") ? "image/webp" : "image/jpeg";

    const qualities = [initialQuality, 0.72, 0.62, 0.5];
    for (let shrinkPass = 0; shrinkPass < 4; shrinkPass++) {
      for (const q of qualities) {
        const dataUrl = encodeAt(targetW, targetH, preferredMime, q);
        const sizeBytes = dataUrlByteSize(dataUrl);
        if (sizeBytes <= maxBytes) {
          return {
            dataUrl,
            mimeType: preferredMime,
            width: targetW,
            height: targetH,
            sizeBytes
          };
        }
      }
      targetW = Math.max(240, Math.round(targetW * 0.75));
      targetH = Math.max(240, Math.round(targetH * 0.75));
    }

    throw new Error("Image could not be compressed under 250 KB. Please choose a smaller image.");
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function validateImageFile(file) {
  if (!file || typeof file.name !== "string") {
    throw new Error("Please select an image file to upload.");
  }
  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  if (!ALLOWED_IMAGE_EXTENSIONS.has(ext) && !(file.type && file.type.startsWith("image/"))) {
    throw new Error("Unsupported file type. Allowed: PNG, JPG, JPEG, WEBP, SVG, GIF, ICO.");
  }
  if (file.size > MAX_UPLOAD_INPUT_BYTES) {
    throw new Error("Image file is larger than 10 MB.");
  }
  return ext || "webp";
}

/**
 * Uploads an image file:
 * - PHP mode: multipart upload to ./php/upload.php
 * - Firebase mode:
 *   a) Cloudinary unsigned browser upload when cloudinaryCloudName + cloudinaryUploadPreset are set;
 *      saves returned `secure_url` (`sourceType: "cloudinary"`) in Firestore `media/{id}`.
 *   b) Firebase Storage upload when `enableStorageUpload: true` and Cloudinary failed/unconfigured.
 *   c) Spark Free-Tier Canvas compression fallback (`<= 250 KB` WebP/JPEG Data-URL,
 *      `sourceType: "data_url"`) in Firestore `media/{id}`.
 */
export async function uploadMediaFile(file, { alt = "" } = {}) {
  const ext = validateImageFile(file);
  const mode = getEffectiveBackendMode();

  if (mode === "php") {
    if (file.size > MAX_STORAGE_BYTES) {
      throw new Error("PHP upload limit is 5 MB.");
    }
    const formData = new FormData();
    formData.append("file", file);
    if (alt) formData.append("alt", alt);

    const res = await fetch(resolvePath("php/upload.php"), {
      method: "POST",
      credentials: "same-origin",
      body: formData
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.ok) {
      throw new Error(json?.error?.message || "Failed to upload image via PHP.");
    }
    invalidateCmsCache();
    return json.data;
  }

  if (mode !== "firebase") {
    throw new Error(
      "Media upload requires Firebase Live mode or PHP mode. Configure Firebase in assets/js/firebase-config.js."
    );
  }

  const [db, fsSdk] = await Promise.all([getFirestoreDb(), loadFirebaseFirestoreSdk()]);
  const { doc, setDoc } = fsSdk;
  const nowIso = new Date().toISOString();
  const id = makeId("media");
  const cleanStem = sanitizeFilename(file.name);

  // Mode A: Cloudinary unsigned direct browser upload
  const cloudName = String(FIREBASE_OPTIONS.cloudinaryCloudName || "").trim();
  const uploadPreset = String(FIREBASE_OPTIONS.cloudinaryUploadPreset || "").trim();
  const cloudFolder = String(FIREBASE_OPTIONS.cloudinaryFolder || "").trim();

  if (cloudName && uploadPreset) {
    let cloudData = null;
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", uploadPreset);
      if (cloudFolder) {
        formData.append("folder", cloudFolder);
      }

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
        {
          method: "POST",
          body: formData
        }
      );
      const parsed = await res.json().catch(() => null);
      if (!res.ok || !parsed?.secure_url) {
        throw new Error(
          parsed?.error?.message || `Cloudinary upload failed with HTTP ${res.status}`
        );
      }
      cloudData = parsed;
    } catch (cloudErr) {
      console.warn(
        "[Thread & Stitch Media] Cloudinary upload failed; trying fallback storage.",
        cloudErr
      );
    }

    if (cloudData) {
      const asset = stripUndefined({
        id,
        url: cloudData.secure_url,
        publicId: cloudData.public_id || undefined,
        filename: `${cleanStem}.${ext}`,
        sourceType: "cloudinary",
        width: typeof cloudData.width === "number" ? cloudData.width : undefined,
        height: typeof cloudData.height === "number" ? cloudData.height : undefined,
        mimeType: file.type || (cloudData.format ? `image/${cloudData.format}` : "image/jpeg"),
        sizeBytes: file.size,
        alt: String(alt || cleanStem).trim(),
        createdAt: nowIso
      });

      // Non-blocking background index writes (to both cms/media_index and media/{id})
      // so Cloudinary upload returns immediately without waiting on optional index rules.
      if (typeof fsSdk.arrayUnion === "function") {
        setDoc(
          doc(db, "cms", "media_index"),
          { items: fsSdk.arrayUnion(asset), updatedAt: nowIso },
          { merge: true }
        ).catch(() => {});
      }
      setDoc(doc(db, "media", id), asset).catch(() => {});
      invalidateCmsCache();
      return { ...asset, usedIn: [] };
    }
  }

  // Mode B: Optional Firebase Storage upload
  if (FIREBASE_OPTIONS.enableStorageUpload && file.size <= MAX_STORAGE_BYTES) {
    let uploadedStorage = null;
    try {
      const [storage, stSdk] = await Promise.all([
        getFirebaseStorage(),
        loadFirebaseStorageSdk()
      ]);
      const storagePath = `uploads/${Date.now()}-${cleanStem}.${ext}`;
      const storageRef = stSdk.ref(storage, storagePath);
      await stSdk.uploadBytes(storageRef, file, {
        contentType: file.type || "image/jpeg"
      });
      const downloadUrl = await stSdk.getDownloadURL(storageRef);
      uploadedStorage = { downloadUrl, storagePath };
    } catch (storageErr) {
      console.warn(
        "[Thread & Stitch Media] Firebase Storage upload failed; falling back to Spark WebP/JPEG compression.",
        storageErr
      );
    }

    if (uploadedStorage) {
      const asset = stripUndefined({
        id,
        url: uploadedStorage.downloadUrl,
        storagePath: uploadedStorage.storagePath,
        filename: `${cleanStem}.${ext}`,
        sourceType: "upload",
        mimeType: file.type || "image/jpeg",
        sizeBytes: file.size,
        alt: String(alt || cleanStem).trim(),
        createdAt: nowIso
      });

      // Non-blocking background index writes (to both cms/media_index and media/{id})
      // so Cloudinary upload returns immediately without waiting on optional index rules.
      if (typeof fsSdk.arrayUnion === "function") {
        setDoc(
          doc(db, "cms", "media_index"),
          { items: fsSdk.arrayUnion(asset), updatedAt: nowIso },
          { merge: true }
        ).catch(() => {});
      }
      setDoc(doc(db, "media", id), asset).catch(() => {});
      invalidateCmsCache();
      return { ...asset, usedIn: [] };
    }
  }

  // Mode C: Spark Free-Tier Canvas compression -> Data-URL in media/{id}
  const compressed = await compressImageToDataUrl(file);
  const outExt = compressed.mimeType === "image/webp" ? "webp" : compressed.mimeType === "image/svg+xml" ? "svg" : "jpg";
  const asset = stripUndefined({
    id,
    url: compressed.dataUrl,
    filename: `${cleanStem}.${outExt}`,
    sourceType: "data_url",
    mimeType: compressed.mimeType,
    sizeBytes: compressed.sizeBytes,
    width: compressed.width,
    height: compressed.height,
    alt: String(alt || cleanStem).trim(),
    createdAt: nowIso
  });

  try {
    await withTimeout(
      setDoc(doc(db, "media", id), asset),
      5000,
      "Firestore media metadata save timed out"
    );
  } catch (fsErr) {
    console.warn("[Thread & Stitch Media] Compressed image ready, but Firestore index write failed/timed out:", fsErr);
  }
  invalidateCmsCache();
  return { ...asset, usedIn: [] };
}

/**
 * Registers an external https:// or local ./assets/images/ URL in the media library.
 */
export async function registerExternalMediaUrl({ url, alt = "", filename } = {}) {
  const cleanUrl = String(url || "").trim();
  if (!cleanUrl) {
    throw new Error("Image URL is required.");
  }
  const isAllowed =
    /^https?:\/\/.+/i.test(cleanUrl) ||
    cleanUrl.startsWith("/images/") ||
    cleanUrl.startsWith("./assets/images/") ||
    cleanUrl.startsWith("assets/images/");
  if (!isAllowed) {
    throw new Error("Enter a valid http(s):// URL or /images/... asset path.");
  }

  const mode = getEffectiveBackendMode();
  if (mode === "php") {
    const res = await fetch(resolvePath("php/upload.php"), {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "register_external", url: cleanUrl, alt, filename })
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.ok) {
      throw new Error(json?.error?.message || "Failed to register external media URL via PHP.");
    }
    invalidateCmsCache();
    return json.data;
  }

  if (mode !== "firebase") {
    throw new Error("Registering external media requires Firebase Live mode or PHP mode.");
  }

  const [db, sdk] = await Promise.all([getFirestoreDb(), loadFirebaseFirestoreSdk()]);
  const { doc, setDoc } = sdk;

  const urlStem = cleanUrl.split("?")[0].split("/").pop() || "external-image";
  const id = makeId("media");
  const nowIso = new Date().toISOString();

  const asset = stripUndefined({
    id,
    url: cleanUrl,
    filename: filename || urlStem,
    sourceType: "external_url",
    mimeType: "image/jpeg",
    alt: String(alt || urlStem).trim(),
    createdAt: nowIso
  });

  try {
    await withTimeout(
      setDoc(doc(db, "media", id), asset),
      5000,
      "Firestore media metadata save timed out"
    );
  } catch (fsErr) {
    console.warn("[Thread & Stitch Media] Compressed image ready, but Firestore index write failed/timed out:", fsErr);
  }
  invalidateCmsCache();
  return { ...asset, usedIn: [] };
}

/**
 * Safely deletes a media asset:
 * 1. Unlinks all references across cms/* documents if `unlink` is true.
 * 2. Deletes the Firebase Storage object if `sourceType === "upload"` and `storagePath` exists.
 * 3. Deletes the `media/{id}` Firestore document (or PHP file + mediaLibrary entry).
 */
export async function deleteMediaAsset(id, { unlink = true } = {}) {
  if (!id) throw new Error("Media asset ID is required.");
  const mode = getEffectiveBackendMode();

  if (mode === "php") {
    const res = await fetch(resolvePath(`php/upload.php?id=${encodeURIComponent(id)}`), {
      method: "DELETE",
      credentials: "same-origin"
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.ok) {
      throw new Error(json?.error?.message || "Failed to delete media asset via PHP.");
    }
    invalidateCmsCache();
    return json.data;
  }

  if (mode !== "firebase") {
    throw new Error("Deleting media requires Firebase Live mode or PHP mode.");
  }

  const [db, fsSdk] = await Promise.all([getFirestoreDb(), loadFirebaseFirestoreSdk()]);
  const { deleteDoc, doc, getDoc, writeBatch } = fsSdk;

  const mediaRef = doc(db, "media", id);
  const mediaSnap = await getDoc(mediaRef);
  if (!mediaSnap.exists()) {
    return null;
  }
  const asset = { id: mediaSnap.id, ...mediaSnap.data() };

  let unlinkedLocations = [];
  const cms = await getCmsSnapshot({ forceRefresh: true });
  const nowIso = new Date().toISOString();

  const batch = writeBatch(db);
  if (unlink && asset.url) {
    const result = unlinkMediaInSnapshot(cms, asset.url);
    unlinkedLocations = result.unlinked;
    for (const docId of result.touchedDocs) {
      batch.set(doc(db, "cms", docId), buildSectionDocPayload(docId, cms, nowIso));
    }
  }
  batch.delete(mediaRef);
  await batch.commit();

  if (asset.sourceType === "upload" && asset.storagePath && FIREBASE_OPTIONS.enableStorageUpload) {
    try {
      const [storage, stSdk] = await Promise.all([
        getFirebaseStorage(),
        loadFirebaseStorageSdk()
      ]);
      await stSdk.deleteObject(stSdk.ref(storage, asset.storagePath));
    } catch {
      // Ignore missing Storage object
    }
  }

  invalidateCmsCache();
  return { deleted: asset, unlinkedLocations };
}
