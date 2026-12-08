import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { makeId, slugify } from "./api-helpers";
import type {
  CmsCategory,
  CmsClientLogo,
  CmsFaq,
  CmsHeroSlide,
  CmsMediaAsset,
  CmsMobilePromoCard,
  CmsProduct,
  CmsSizeGuidePage,
  CmsSnapshot,
  CmsTestimonial,
} from "./cms-types";

export const CMS_DATA_FILE = path.join(process.cwd(), "data", "cms.json");
export const CMS_SEED_FILE = path.join(
  process.cwd(),
  "docs",
  "thread-and-stitch-seed-content.json"
);
export const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");

let writeQueue: Promise<unknown> = Promise.resolve();

function withCmsWriteLock<T>(task: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(task, task);
  writeQueue = next.catch(() => undefined);
  return next;
}

export function revalidateCms(): void {
  try {
    revalidatePath("/", "layout");
  } catch {
    // No-op when invoked outside a Next.js request context
  }
}

const DEFAULT_SIZE_GUIDE: CmsSizeGuidePage = {
  eyebrow: "Garment Fit & Sizing",
  heading: "Thread & Stitch Size Guide",
  subtitle:
    "Compare flat-lay garment measurements in inches or centimeters across our regular crew necks, corporate polos, and heavyweight oversized fits.",
  flatLayTip:
    "Lay a T-shirt or polo you already own flat on a table and measure across the chest (2.5 cm below the armhole) and down from the highest shoulder point.",
  garmentVsBodyNote:
    "All values below are actual finished garment measurements (+/- 1.2 cm manufacturing tolerance), not body measurements.",
  exchangeReassurance:
    "Need sizing help for a corporate batch? Message 074 113 4881 on WhatsApp to request a physical sample size set before bulk production.",
  tables: [
    {
      id: "regular-crew-polo",
      title: "Classic Crew Neck & Corporate Pique Polo (Regular Fit)",
      note: "Balanced Sri Lankan retail and corporate uniform cut.",
      columns: ["Size", "Chest", "Length", "Shoulder"],
      cm: [
        { size: "XS", chest: 94, length: 66, shoulder: 42 },
        { size: "S", chest: 99, length: 69, shoulder: 44 },
        { size: "M", chest: 104, length: 71, shoulder: 46 },
        { size: "L", chest: 110, length: 74, shoulder: 48 },
        { size: "XL", chest: 116, length: 76, shoulder: 50 },
        { size: "XXL", chest: 122, length: 79, shoulder: 53 },
      ],
      in: [
        { size: "XS", chest: 37.0, length: 26.0, shoulder: 16.5 },
        { size: "S", chest: 39.0, length: 27.2, shoulder: 17.3 },
        { size: "M", chest: 41.0, length: 28.0, shoulder: 18.1 },
        { size: "L", chest: 43.3, length: 29.1, shoulder: 18.9 },
        { size: "XL", chest: 45.7, length: 29.9, shoulder: 19.7 },
        { size: "XXL", chest: 48.0, length: 31.1, shoulder: 20.9 },
      ],
    },
    {
      id: "oversized-boxy",
      title: "Heavyweight 240 GSM Oversized Drop-Shoulder Tee",
      note: "Relaxed boxy drape with dropped shoulder seams.",
      columns: ["Size", "Chest", "Length", "Shoulder"],
      cm: [
        { size: "XS", chest: 106, length: 68, shoulder: 51 },
        { size: "S", chest: 112, length: 70, shoulder: 53 },
        { size: "M", chest: 118, length: 73, shoulder: 55 },
        { size: "L", chest: 124, length: 75, shoulder: 57 },
        { size: "XL", chest: 130, length: 78, shoulder: 59 },
        { size: "XXL", chest: 136, length: 80, shoulder: 61 },
      ],
      in: [
        { size: "XS", chest: 41.7, length: 26.8, shoulder: 20.1 },
        { size: "S", chest: 44.1, length: 27.6, shoulder: 20.9 },
        { size: "M", chest: 46.5, length: 28.7, shoulder: 21.7 },
        { size: "L", chest: 48.8, length: 29.5, shoulder: 22.4 },
        { size: "XL", chest: 51.2, length: 30.7, shoulder: 23.2 },
        { size: "XXL", chest: 53.5, length: 31.5, shoulder: 24.0 },
      ],
    },
  ],
};

function guessMimeFromUrl(url: string): string {
  const lower = url.toLowerCase().split("?")[0];
  if (lower.endsWith(".svg")) return "image/svg+xml";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".gif")) return "image/gif";
  if (lower.endsWith(".ico")) return "image/x-icon";
  return "image/jpeg";
}

function collectSeedMediaAssets(snapshot: CmsSnapshot): CmsMediaAsset[] {
  const seen = new Map<string, { url: string; alt: string }>();
  const add = (url: string | undefined, alt: string | undefined) => {
    if (!url || typeof url !== "string" || !url.trim()) return;
    const clean = url.trim();
    if (!seen.has(clean)) {
      seen.set(clean, { url: clean, alt: (alt || "").trim() });
    }
  };

  add(snapshot.siteSettings.logoImageUrl, snapshot.siteSettings.logoAlt);
  add(snapshot.siteSettings.faviconUrl, "Thread & Stitch favicon");
  add(snapshot.siteSettings.seoDefaults?.ogImageUrl, "Thread & Stitch social preview");

  for (const slide of snapshot.heroSlides) {
    add(slide.imageUrl, slide.imageAlt);
  }
  for (const card of snapshot.mobilePromoCards) {
    add(card.imageUrl, card.imageAlt);
  }

  add(
    snapshot.homeSections.welcomeAbout.primaryImageUrl,
    snapshot.homeSections.welcomeAbout.primaryImageAlt
  );
  add(
    snapshot.homeSections.welcomeAbout.secondaryImageUrl,
    snapshot.homeSections.welcomeAbout.secondaryImageAlt
  );
  add(
    snapshot.homeSections.midPageCtaBanner.backgroundImageUrl,
    snapshot.homeSections.midPageCtaBanner.backgroundImageAlt
  );
  add(
    snapshot.homeSections.quoteBanner.backgroundImageUrl,
    snapshot.homeSections.quoteBanner.backgroundImageAlt
  );

  for (const cat of snapshot.categories) {
    add(cat.imageUrl, cat.imageAlt);
  }
  for (const prod of snapshot.products) {
    add(prod.imageUrl, prod.imageAlt);
    for (const galUrl of prod.galleryImages || []) {
      add(galUrl, prod.imageAlt || prod.title);
    }
  }
  for (const client of snapshot.clientLogos) {
    add(client.imageUrl, client.alt || client.name);
  }
  for (const test of snapshot.testimonials) {
    add(test.avatarUrl, test.authorName);
  }

  add(snapshot.pages.about.bannerImageUrl, snapshot.pages.about.bannerImageAlt);
  add(snapshot.pages.contact.bannerImageUrl, snapshot.pages.contact.bannerImageAlt);
  add(snapshot.pages.customOrders.bannerImageUrl, snapshot.pages.customOrders.bannerImageAlt);
  add(snapshot.pages.getAQuote.bannerImageUrl, snapshot.pages.getAQuote.bannerImageAlt);
  add(snapshot.pages.faq.bannerImageUrl, snapshot.pages.faq.bannerImageAlt);
  add(snapshot.pages.gallery.bannerImageUrl, snapshot.pages.gallery.bannerImageAlt);

  for (const item of snapshot.pages.gallery.items || []) {
    add(item.imageUrl, item.alt || item.title);
  }

  const now = new Date().toISOString();
  let index = 1;
  return Array.from(seen.values()).map(({ url, alt }) => {
    const parts = url.split("/");
    const filename = parts[parts.length - 1] || `asset-${index}`;
    const id = `media-seed-${String(index++).padStart(3, "0")}`;
    return {
      id,
      url,
      filename,
      sourceType: "seed" as const,
      mimeType: guessMimeFromUrl(url),
      alt: alt || filename,
      createdAt: now,
    };
  });
}

function normalizeSnapshot(raw: Partial<CmsSnapshot>): CmsSnapshot {
  const snapshot = raw as CmsSnapshot;
  if (!snapshot.pages.sizeGuide) {
    snapshot.pages.sizeGuide = DEFAULT_SIZE_GUIDE;
  }
  if (!Array.isArray(snapshot.mediaLibrary) || snapshot.mediaLibrary.length === 0) {
    snapshot.mediaLibrary = collectSeedMediaAssets(snapshot);
  }
  if (!snapshot.updatedAt) {
    snapshot.updatedAt = new Date().toISOString();
  }
  return snapshot;
}

async function writeCmsFileAtomic(snapshot: CmsSnapshot): Promise<void> {
  await mkdir(path.dirname(CMS_DATA_FILE), { recursive: true });
  const payload = JSON.stringify(
    {
      ...snapshot,
      updatedAt: new Date().toISOString(),
    },
    null,
    2
  );
  const tmpFile = `${CMS_DATA_FILE}.tmp-${process.pid}-${Date.now()}`;
  await writeFile(tmpFile, payload, "utf8");
  try {
    await rename(tmpFile, CMS_DATA_FILE);
  } catch {
    // Windows fallback if file lock prevents atomic rename
    await writeFile(CMS_DATA_FILE, payload, "utf8");
    await unlink(tmpFile).catch(() => undefined);
  }
}

async function ensureSeededInternal(): Promise<CmsSnapshot> {
  try {
    const existing = await readFile(CMS_DATA_FILE, "utf8");
    const parsed = JSON.parse(existing) as Partial<CmsSnapshot>;
    return normalizeSnapshot(parsed);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code && code !== "ENOENT") {
      // If JSON was malformed or unreadable, try re-seeding only when missing
      throw err;
    }
    const seedRaw = await readFile(CMS_SEED_FILE, "utf8");
    const seedParsed = JSON.parse(seedRaw) as Partial<CmsSnapshot>;
    const normalized = normalizeSnapshot(seedParsed);
    await writeCmsFileAtomic(normalized);
    return normalized;
  }
}

/**
 * Returns the full live CMS snapshot. Auto-seeds `data/cms.json` from
 * `docs/thread-and-stitch-seed-content.json` on first access if missing.
 */
export async function getCmsSnapshot(): Promise<CmsSnapshot> {
  try {
    const existing = await readFile(CMS_DATA_FILE, "utf8");
    return normalizeSnapshot(JSON.parse(existing) as Partial<CmsSnapshot>);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code !== "ENOENT") {
      throw err;
    }
    return withCmsWriteLock(() => ensureSeededInternal());
  }
}

export async function saveCmsSnapshot(snapshot: CmsSnapshot): Promise<CmsSnapshot> {
  return withCmsWriteLock(async () => {
    const normalized = normalizeSnapshot(snapshot);
    await writeCmsFileAtomic(normalized);
    revalidateCms();
    return normalized;
  });
}

export async function updateCmsSection<K extends keyof CmsSnapshot>(
  key: K,
  value: CmsSnapshot[K]
): Promise<CmsSnapshot> {
  return withCmsWriteLock(async () => {
    const current = await ensureSeededInternal();
    const updated: CmsSnapshot = {
      ...current,
      [key]: value,
      updatedAt: new Date().toISOString(),
    };
    await writeCmsFileAtomic(updated);
    revalidateCms();
    return updated;
  });
}

function deepMergeObjects<T extends Record<string, unknown>>(
  target: T,
  patch: Record<string, unknown>
): T {
  const result: Record<string, unknown> = { ...target };
  for (const [key, value] of Object.entries(patch)) {
    if (
      value !== null &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      typeof result[key] === "object" &&
      result[key] !== null &&
      !Array.isArray(result[key])
    ) {
      result[key] = deepMergeObjects(
        result[key] as Record<string, unknown>,
        value as Record<string, unknown>
      );
    } else if (value !== undefined) {
      result[key] = value;
    }
  }
  return result as T;
}

export async function updateCmsSettings(patch: {
  siteSettings?: Record<string, unknown>;
  navigation?: Record<string, unknown>;
  homeSections?: Record<string, unknown>;
  pages?: Record<string, unknown>;
}): Promise<CmsSnapshot> {
  return withCmsWriteLock(async () => {
    const current = await ensureSeededInternal();
    const updated: CmsSnapshot = {
      ...current,
      siteSettings: patch.siteSettings
        ? deepMergeObjects(
            current.siteSettings as unknown as Record<string, unknown>,
            patch.siteSettings
          ) as unknown as CmsSnapshot["siteSettings"]
        : current.siteSettings,
      navigation: patch.navigation
        ? deepMergeObjects(
            current.navigation as unknown as Record<string, unknown>,
            patch.navigation
          ) as unknown as CmsSnapshot["navigation"]
        : current.navigation,
      homeSections: patch.homeSections
        ? deepMergeObjects(
            current.homeSections as unknown as Record<string, unknown>,
            patch.homeSections
          ) as unknown as CmsSnapshot["homeSections"]
        : current.homeSections,
      pages: patch.pages
        ? deepMergeObjects(
            current.pages as unknown as Record<string, unknown>,
            patch.pages
          ) as unknown as CmsSnapshot["pages"]
        : current.pages,
      updatedAt: new Date().toISOString(),
    };
    await writeCmsFileAtomic(updated);
    revalidateCms();
    return updated;
  });
}

// ---------------------------------------------------------------------------
// Categories CRUD
// ---------------------------------------------------------------------------

export async function listCategories(slug?: string): Promise<CmsCategory[]> {
  const cms = await getCmsSnapshot();
  const sorted = [...cms.categories].sort(
    (a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999)
  );
  if (slug) {
    return sorted.filter((c) => c.slug === slug);
  }
  return sorted;
}

export async function createCategory(
  input: Omit<CmsCategory, "id"> & { id?: string }
): Promise<CmsCategory> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    const slug = slugify(input.slug || input.name);
    if (!slug) {
      throw new Error("Category slug or name is required.");
    }
    if (cms.categories.some((c) => c.slug === slug)) {
      const err = new Error(`Category with slug "${slug}" already exists.`);
      (err as Error & { code?: string }).code = "CONFLICT";
      throw err;
    }

    const item: CmsCategory = {
      ...input,
      id: input.id?.trim() || makeId("cat"),
      slug,
      displayOrder:
        typeof input.displayOrder === "number"
          ? input.displayOrder
          : cms.categories.length + 1,
      subcategories: Array.isArray(input.subcategories) ? input.subcategories : [],
      isVisible: input.isVisible ?? true,
    };

    cms.categories.push(item);
    await writeCmsFileAtomic(cms);
    revalidateCms();
    return item;
  });
}

export async function updateCategory(
  id: string,
  patch: Partial<CmsCategory>
): Promise<CmsCategory | null> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    const idx = cms.categories.findIndex((c) => c.id === id);
    if (idx === -1) return null;

    const nextSlug = patch.slug ? slugify(patch.slug) : cms.categories[idx].slug;
    if (
      nextSlug &&
      cms.categories.some((c, i) => i !== idx && c.slug === nextSlug)
    ) {
      const err = new Error(`Category with slug "${nextSlug}" already exists.`);
      (err as Error & { code?: string }).code = "CONFLICT";
      throw err;
    }

    const updated: CmsCategory = {
      ...cms.categories[idx],
      ...patch,
      id,
      slug: nextSlug,
    };
    cms.categories[idx] = updated;
    await writeCmsFileAtomic(cms);
    revalidateCms();
    return updated;
  });
}

export async function deleteCategory(id: string): Promise<CmsCategory | null> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    const idx = cms.categories.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    const [removed] = cms.categories.splice(idx, 1);
    await writeCmsFileAtomic(cms);
    revalidateCms();
    return removed;
  });
}

// ---------------------------------------------------------------------------
// Products CRUD
// ---------------------------------------------------------------------------

export async function listProducts(filters?: {
  category?: string;
  featured?: boolean;
  slug?: string;
  q?: string;
  includeHidden?: boolean;
}): Promise<CmsProduct[]> {
  const cms = await getCmsSnapshot();
  let items = [...cms.products];

  if (!filters?.includeHidden) {
    items = items.filter((p) => p.isVisible !== false);
  }
  if (filters?.slug) {
    items = items.filter((p) => p.slug === filters.slug);
  }
  if (filters?.category && filters.category !== "all") {
    items = items.filter((p) => p.categorySlug === filters.category);
  }
  if (filters?.featured) {
    items = items.filter((p) => p.featured);
  }
  if (filters?.q) {
    const needle = filters.q.toLowerCase().trim();
    items = items.filter(
      (p) =>
        p.title.toLowerCase().includes(needle) ||
        p.shortDescription.toLowerCase().includes(needle) ||
        p.fabric.toLowerCase().includes(needle) ||
        p.categorySlug.toLowerCase().includes(needle)
    );
  }
  return items;
}

export async function getProductBySlug(slug: string): Promise<CmsProduct | null> {
  const cms = await getCmsSnapshot();
  return cms.products.find((p) => p.slug === slug) ?? null;
}

export async function createProduct(
  input: Omit<CmsProduct, "id"> & { id?: string }
): Promise<CmsProduct> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    const slug = slugify(input.slug || input.title);
    if (!slug) {
      throw new Error("Product slug or title is required.");
    }
    if (cms.products.some((p) => p.slug === slug)) {
      const err = new Error(`Product with slug "${slug}" already exists.`);
      (err as Error & { code?: string }).code = "CONFLICT";
      throw err;
    }

    const now = new Date().toISOString();
    const item: CmsProduct = {
      ...input,
      id: input.id?.trim() || makeId("prod"),
      slug,
      startingPriceLkr: Math.max(0, Math.round(Number(input.startingPriceLkr) || 0)),
      moq: Math.max(1, Math.round(Number(input.moq) || 1)),
      printMethods: Array.isArray(input.printMethods) ? input.printMethods : [],
      colors: Array.isArray(input.colors) ? input.colors : [],
      sizes: Array.isArray(input.sizes) ? input.sizes : ["S", "M", "L", "XL"],
      galleryImages:
        Array.isArray(input.galleryImages) && input.galleryImages.length > 0
          ? input.galleryImages
          : input.imageUrl
          ? [input.imageUrl]
          : [],
      featured: Boolean(input.featured),
      isVisible: input.isVisible ?? true,
      createdAt: now,
      updatedAt: now,
    };

    cms.products.push(item);
    await writeCmsFileAtomic(cms);
    revalidateCms();
    return item;
  });
}

export async function updateProduct(
  id: string,
  patch: Partial<CmsProduct>
): Promise<CmsProduct | null> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    const idx = cms.products.findIndex((p) => p.id === id);
    if (idx === -1) return null;

    const nextSlug = patch.slug ? slugify(patch.slug) : cms.products[idx].slug;
    if (
      nextSlug &&
      cms.products.some((p, i) => i !== idx && p.slug === nextSlug)
    ) {
      const err = new Error(`Product with slug "${nextSlug}" already exists.`);
      (err as Error & { code?: string }).code = "CONFLICT";
      throw err;
    }

    const updated: CmsProduct = {
      ...cms.products[idx],
      ...patch,
      id,
      slug: nextSlug,
      ...(patch.startingPriceLkr !== undefined
        ? { startingPriceLkr: Math.max(0, Math.round(Number(patch.startingPriceLkr))) }
        : {}),
      ...(patch.moq !== undefined
        ? { moq: Math.max(1, Math.round(Number(patch.moq))) }
        : {}),
      updatedAt: new Date().toISOString(),
    };
    cms.products[idx] = updated;
    await writeCmsFileAtomic(cms);
    revalidateCms();
    return updated;
  });
}

export async function deleteProduct(id: string): Promise<CmsProduct | null> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    const idx = cms.products.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    const [removed] = cms.products.splice(idx, 1);
    await writeCmsFileAtomic(cms);
    revalidateCms();
    return removed;
  });
}

// ---------------------------------------------------------------------------
// Hero Slides & Mobile Promo Cards CRUD
// ---------------------------------------------------------------------------

export async function getHeroContent(): Promise<{
  heroSlides: CmsHeroSlide[];
  mobilePromoCards: CmsMobilePromoCard[];
}> {
  const cms = await getCmsSnapshot();
  return {
    heroSlides: cms.heroSlides,
    mobilePromoCards: cms.mobilePromoCards,
  };
}

export async function createHeroSlide(
  input: Omit<CmsHeroSlide, "id"> & { id?: string }
): Promise<CmsHeroSlide> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    const item: CmsHeroSlide = {
      ...input,
      id: input.id?.trim() || makeId("hero"),
      isVisible: input.isVisible ?? true,
    };
    cms.heroSlides.push(item);
    await writeCmsFileAtomic(cms);
    revalidateCms();
    return item;
  });
}

export async function createMobilePromoCard(
  input: Omit<CmsMobilePromoCard, "id"> & { id?: string }
): Promise<CmsMobilePromoCard> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    const item: CmsMobilePromoCard = {
      ...input,
      id: input.id?.trim() || makeId("mobile"),
      isVisible: input.isVisible ?? true,
    };
    cms.mobilePromoCards.push(item);
    await writeCmsFileAtomic(cms);
    revalidateCms();
    return item;
  });
}

export async function updateHeroSlide(
  id: string,
  patch: Partial<CmsHeroSlide>
): Promise<CmsHeroSlide | null> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    const idx = cms.heroSlides.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    cms.heroSlides[idx] = { ...cms.heroSlides[idx], ...patch, id };
    await writeCmsFileAtomic(cms);
    revalidateCms();
    return cms.heroSlides[idx];
  });
}

export async function updateMobilePromoCard(
  id: string,
  patch: Partial<CmsMobilePromoCard>
): Promise<CmsMobilePromoCard | null> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    const idx = cms.mobilePromoCards.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    cms.mobilePromoCards[idx] = { ...cms.mobilePromoCards[idx], ...patch, id };
    await writeCmsFileAtomic(cms);
    revalidateCms();
    return cms.mobilePromoCards[idx];
  });
}

export async function replaceHeroContent(payload: {
  heroSlides?: CmsHeroSlide[];
  mobilePromoCards?: CmsMobilePromoCard[];
}): Promise<{ heroSlides: CmsHeroSlide[]; mobilePromoCards: CmsMobilePromoCard[] }> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    if (Array.isArray(payload.heroSlides)) {
      cms.heroSlides = payload.heroSlides;
    }
    if (Array.isArray(payload.mobilePromoCards)) {
      cms.mobilePromoCards = payload.mobilePromoCards;
    }
    await writeCmsFileAtomic(cms);
    revalidateCms();
    return {
      heroSlides: cms.heroSlides,
      mobilePromoCards: cms.mobilePromoCards,
    };
  });
}

export async function deleteHeroItem(
  id: string,
  target?: "heroSlide" | "mobilePromoCard"
): Promise<{ removed: CmsHeroSlide | CmsMobilePromoCard; target: string } | null> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    if (!target || target === "heroSlide") {
      const idx = cms.heroSlides.findIndex((s) => s.id === id);
      if (idx !== -1) {
        const [removed] = cms.heroSlides.splice(idx, 1);
        await writeCmsFileAtomic(cms);
        revalidateCms();
        return { removed, target: "heroSlide" };
      }
    }
    if (!target || target === "mobilePromoCard") {
      const idx = cms.mobilePromoCards.findIndex((c) => c.id === id);
      if (idx !== -1) {
        const [removed] = cms.mobilePromoCards.splice(idx, 1);
        await writeCmsFileAtomic(cms);
        revalidateCms();
        return { removed, target: "mobilePromoCard" };
      }
    }
    return null;
  });
}

// ---------------------------------------------------------------------------
// Testimonials CRUD
// ---------------------------------------------------------------------------

export async function listTestimonials(featuredOnly = false): Promise<CmsTestimonial[]> {
  const cms = await getCmsSnapshot();
  const list = [...cms.testimonials].sort(
    (a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999)
  );
  return featuredOnly ? list.filter((t) => t.featured) : list;
}

export async function createTestimonial(
  input: Omit<CmsTestimonial, "id"> & { id?: string }
): Promise<CmsTestimonial> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    const item: CmsTestimonial = {
      ...input,
      id: input.id?.trim() || makeId("test"),
      rating: Math.min(5, Math.max(1, Math.round(Number(input.rating) || 5))),
      featured: Boolean(input.featured ?? true),
    };
    cms.testimonials.push(item);
    await writeCmsFileAtomic(cms);
    revalidateCms();
    return item;
  });
}

export async function updateTestimonial(
  id: string,
  patch: Partial<CmsTestimonial>
): Promise<CmsTestimonial | null> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    const idx = cms.testimonials.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    cms.testimonials[idx] = {
      ...cms.testimonials[idx],
      ...patch,
      id,
      ...(patch.rating !== undefined
        ? { rating: Math.min(5, Math.max(1, Math.round(Number(patch.rating)))) }
        : {}),
    };
    await writeCmsFileAtomic(cms);
    revalidateCms();
    return cms.testimonials[idx];
  });
}

export async function deleteTestimonial(id: string): Promise<CmsTestimonial | null> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    const idx = cms.testimonials.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    const [removed] = cms.testimonials.splice(idx, 1);
    await writeCmsFileAtomic(cms);
    revalidateCms();
    return removed;
  });
}

// ---------------------------------------------------------------------------
// FAQs CRUD
// ---------------------------------------------------------------------------

export async function listFaqs(category?: string): Promise<CmsFaq[]> {
  const cms = await getCmsSnapshot();
  const sorted = [...cms.faqs].sort(
    (a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999)
  );
  if (category && category !== "All") {
    return sorted.filter((f) => f.category === category);
  }
  return sorted;
}

export async function createFaq(
  input: Omit<CmsFaq, "id"> & { id?: string }
): Promise<CmsFaq> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    const item: CmsFaq = {
      ...input,
      id: input.id?.trim() || makeId("faq"),
      displayOrder:
        typeof input.displayOrder === "number"
          ? input.displayOrder
          : cms.faqs.length + 1,
    };
    cms.faqs.push(item);
    await writeCmsFileAtomic(cms);
    revalidateCms();
    return item;
  });
}

export async function updateFaq(
  id: string,
  patch: Partial<CmsFaq>
): Promise<CmsFaq | null> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    const idx = cms.faqs.findIndex((f) => f.id === id);
    if (idx === -1) return null;
    cms.faqs[idx] = { ...cms.faqs[idx], ...patch, id };
    await writeCmsFileAtomic(cms);
    revalidateCms();
    return cms.faqs[idx];
  });
}

export async function deleteFaq(id: string): Promise<CmsFaq | null> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    const idx = cms.faqs.findIndex((f) => f.id === id);
    if (idx === -1) return null;
    const [removed] = cms.faqs.splice(idx, 1);
    await writeCmsFileAtomic(cms);
    revalidateCms();
    return removed;
  });
}

// ---------------------------------------------------------------------------
// Client Logos CRUD
// ---------------------------------------------------------------------------

export async function listClientLogos(): Promise<CmsClientLogo[]> {
  const cms = await getCmsSnapshot();
  return [...cms.clientLogos].sort(
    (a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999)
  );
}

export async function createClientLogo(
  input: Omit<CmsClientLogo, "id"> & { id?: string }
): Promise<CmsClientLogo> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    const item: CmsClientLogo = {
      ...input,
      id: input.id?.trim() || makeId("client"),
    };
    cms.clientLogos.push(item);
    await writeCmsFileAtomic(cms);
    revalidateCms();
    return item;
  });
}

export async function updateClientLogo(
  id: string,
  patch: Partial<CmsClientLogo>
): Promise<CmsClientLogo | null> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    const idx = cms.clientLogos.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    cms.clientLogos[idx] = { ...cms.clientLogos[idx], ...patch, id };
    await writeCmsFileAtomic(cms);
    revalidateCms();
    return cms.clientLogos[idx];
  });
}

export async function deleteClientLogo(id: string): Promise<CmsClientLogo | null> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    const idx = cms.clientLogos.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    const [removed] = cms.clientLogos.splice(idx, 1);
    await writeCmsFileAtomic(cms);
    revalidateCms();
    return removed;
  });
}

// ---------------------------------------------------------------------------
// Media Library CRUD & Safe Reference Scanning/Unlinking
// ---------------------------------------------------------------------------

export function findMediaReferencesInSnapshot(
  cms: CmsSnapshot,
  targetUrl: string
): string[] {
  const refs: string[] = [];
  if (!targetUrl) return refs;

  if (cms.siteSettings.logoImageUrl === targetUrl) refs.push("siteSettings.logoImageUrl");
  if (cms.siteSettings.faviconUrl === targetUrl) refs.push("siteSettings.faviconUrl");
  if (cms.siteSettings.seoDefaults?.ogImageUrl === targetUrl) {
    refs.push("siteSettings.seoDefaults.ogImageUrl");
  }

  cms.heroSlides.forEach((slide) => {
    if (slide.imageUrl === targetUrl) refs.push(`heroSlides:${slide.id}`);
  });
  cms.mobilePromoCards.forEach((card) => {
    if (card.imageUrl === targetUrl) refs.push(`mobilePromoCards:${card.id}`);
  });

  if (cms.homeSections.welcomeAbout.primaryImageUrl === targetUrl) {
    refs.push("homeSections.welcomeAbout.primaryImageUrl");
  }
  if (cms.homeSections.welcomeAbout.secondaryImageUrl === targetUrl) {
    refs.push("homeSections.welcomeAbout.secondaryImageUrl");
  }
  if (cms.homeSections.midPageCtaBanner.backgroundImageUrl === targetUrl) {
    refs.push("homeSections.midPageCtaBanner.backgroundImageUrl");
  }
  if (cms.homeSections.quoteBanner.backgroundImageUrl === targetUrl) {
    refs.push("homeSections.quoteBanner.backgroundImageUrl");
  }

  cms.categories.forEach((cat) => {
    if (cat.imageUrl === targetUrl) refs.push(`categories:${cat.slug}`);
  });
  cms.products.forEach((prod) => {
    if (prod.imageUrl === targetUrl) refs.push(`products:${prod.slug}.imageUrl`);
    if (prod.galleryImages?.includes(targetUrl)) {
      refs.push(`products:${prod.slug}.galleryImages`);
    }
  });
  cms.clientLogos.forEach((client) => {
    if (client.imageUrl === targetUrl) refs.push(`clientLogos:${client.id}`);
  });
  cms.testimonials.forEach((test) => {
    if (test.avatarUrl === targetUrl) refs.push(`testimonials:${test.id}`);
  });

  if (cms.pages.about.bannerImageUrl === targetUrl) refs.push("pages.about.bannerImageUrl");
  if (cms.pages.contact.bannerImageUrl === targetUrl) refs.push("pages.contact.bannerImageUrl");
  if (cms.pages.customOrders.bannerImageUrl === targetUrl) {
    refs.push("pages.customOrders.bannerImageUrl");
  }
  if (cms.pages.getAQuote.bannerImageUrl === targetUrl) {
    refs.push("pages.getAQuote.bannerImageUrl");
  }
  if (cms.pages.faq.bannerImageUrl === targetUrl) refs.push("pages.faq.bannerImageUrl");
  if (cms.pages.gallery.bannerImageUrl === targetUrl) refs.push("pages.gallery.bannerImageUrl");

  cms.pages.gallery.items.forEach((item) => {
    if (item.imageUrl === targetUrl) refs.push(`pages.gallery.items:${item.id}`);
  });

  return refs;
}

function unlinkMediaReferencesInSnapshot(cms: CmsSnapshot, targetUrl: string): string[] {
  const unlinked: string[] = [];
  if (!targetUrl) return unlinked;

  if (cms.siteSettings.logoImageUrl === targetUrl) {
    cms.siteSettings.logoImageUrl = "";
    unlinked.push("siteSettings.logoImageUrl");
  }
  if (cms.siteSettings.faviconUrl === targetUrl) {
    cms.siteSettings.faviconUrl = "";
    unlinked.push("siteSettings.faviconUrl");
  }
  if (cms.siteSettings.seoDefaults?.ogImageUrl === targetUrl) {
    cms.siteSettings.seoDefaults.ogImageUrl = "";
    unlinked.push("siteSettings.seoDefaults.ogImageUrl");
  }

  for (const slide of cms.heroSlides) {
    if (slide.imageUrl === targetUrl) {
      slide.imageUrl = "";
      unlinked.push(`heroSlides:${slide.id}`);
    }
  }
  for (const card of cms.mobilePromoCards) {
    if (card.imageUrl === targetUrl) {
      card.imageUrl = "";
      unlinked.push(`mobilePromoCards:${card.id}`);
    }
  }

  if (cms.homeSections.welcomeAbout.primaryImageUrl === targetUrl) {
    cms.homeSections.welcomeAbout.primaryImageUrl = "";
    unlinked.push("homeSections.welcomeAbout.primaryImageUrl");
  }
  if (cms.homeSections.welcomeAbout.secondaryImageUrl === targetUrl) {
    cms.homeSections.welcomeAbout.secondaryImageUrl = "";
    unlinked.push("homeSections.welcomeAbout.secondaryImageUrl");
  }
  if (cms.homeSections.midPageCtaBanner.backgroundImageUrl === targetUrl) {
    cms.homeSections.midPageCtaBanner.backgroundImageUrl = "";
    unlinked.push("homeSections.midPageCtaBanner.backgroundImageUrl");
  }
  if (cms.homeSections.quoteBanner.backgroundImageUrl === targetUrl) {
    cms.homeSections.quoteBanner.backgroundImageUrl = "";
    unlinked.push("homeSections.quoteBanner.backgroundImageUrl");
  }

  for (const cat of cms.categories) {
    if (cat.imageUrl === targetUrl) {
      cat.imageUrl = "";
      unlinked.push(`categories:${cat.slug}`);
    }
  }
  for (const prod of cms.products) {
    if (prod.imageUrl === targetUrl) {
      prod.imageUrl = "";
      unlinked.push(`products:${prod.slug}.imageUrl`);
    }
    if (prod.galleryImages?.includes(targetUrl)) {
      prod.galleryImages = prod.galleryImages.filter((u) => u !== targetUrl);
      unlinked.push(`products:${prod.slug}.galleryImages`);
    }
  }
  for (const client of cms.clientLogos) {
    if (client.imageUrl === targetUrl) {
      client.imageUrl = "";
      unlinked.push(`clientLogos:${client.id}`);
    }
  }
  for (const test of cms.testimonials) {
    if (test.avatarUrl === targetUrl) {
      test.avatarUrl = "";
      unlinked.push(`testimonials:${test.id}`);
    }
  }

  if (cms.pages.about.bannerImageUrl === targetUrl) {
    cms.pages.about.bannerImageUrl = "";
    unlinked.push("pages.about.bannerImageUrl");
  }
  if (cms.pages.contact.bannerImageUrl === targetUrl) {
    cms.pages.contact.bannerImageUrl = "";
    unlinked.push("pages.contact.bannerImageUrl");
  }
  if (cms.pages.customOrders.bannerImageUrl === targetUrl) {
    cms.pages.customOrders.bannerImageUrl = "";
    unlinked.push("pages.customOrders.bannerImageUrl");
  }
  if (cms.pages.getAQuote.bannerImageUrl === targetUrl) {
    cms.pages.getAQuote.bannerImageUrl = "";
    unlinked.push("pages.getAQuote.bannerImageUrl");
  }
  if (cms.pages.faq.bannerImageUrl === targetUrl) {
    cms.pages.faq.bannerImageUrl = "";
    unlinked.push("pages.faq.bannerImageUrl");
  }
  if (cms.pages.gallery.bannerImageUrl === targetUrl) {
    cms.pages.gallery.bannerImageUrl = "";
    unlinked.push("pages.gallery.bannerImageUrl");
  }

  for (const item of cms.pages.gallery.items) {
    if (item.imageUrl === targetUrl) {
      item.imageUrl = "";
      unlinked.push(`pages.gallery.items:${item.id}`);
    }
  }

  return unlinked;
}

export async function listMediaAssets(): Promise<CmsMediaAsset[]> {
  const cms = await getCmsSnapshot();
  return cms.mediaLibrary
    .map((asset) => ({
      ...asset,
      usedIn: findMediaReferencesInSnapshot(cms, asset.url),
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getMediaReferences(id: string): Promise<{
  asset: CmsMediaAsset | null;
  usedIn: string[];
}> {
  const cms = await getCmsSnapshot();
  const asset = cms.mediaLibrary.find((m) => m.id === id) ?? null;
  if (!asset) return { asset: null, usedIn: [] };
  return {
    asset,
    usedIn: findMediaReferencesInSnapshot(cms, asset.url),
  };
}

export async function registerMediaAsset(
  input: Omit<CmsMediaAsset, "id" | "createdAt" | "usedIn"> & { id?: string }
): Promise<CmsMediaAsset> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    const asset: CmsMediaAsset = {
      ...input,
      id: input.id?.trim() || makeId("media"),
      createdAt: new Date().toISOString(),
    };
    cms.mediaLibrary.unshift(asset);
    await writeCmsFileAtomic(cms);
    revalidateCms();
    return {
      ...asset,
      usedIn: findMediaReferencesInSnapshot(cms, asset.url),
    };
  });
}

export async function updateMediaAsset(
  id: string,
  patch: Partial<Pick<CmsMediaAsset, "alt" | "filename">>
): Promise<CmsMediaAsset | null> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    const idx = cms.mediaLibrary.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    cms.mediaLibrary[idx] = {
      ...cms.mediaLibrary[idx],
      ...(patch.alt !== undefined ? { alt: patch.alt } : {}),
      ...(patch.filename !== undefined ? { filename: patch.filename } : {}),
    };
    await writeCmsFileAtomic(cms);
    revalidateCms();
    return {
      ...cms.mediaLibrary[idx],
      usedIn: findMediaReferencesInSnapshot(cms, cms.mediaLibrary[idx].url),
    };
  });
}

export async function deleteMediaAsset(id: string): Promise<{
  deleted: CmsMediaAsset;
  unlinkedLocations: string[];
} | null> {
  return withCmsWriteLock(async () => {
    const cms = await ensureSeededInternal();
    const idx = cms.mediaLibrary.findIndex((m) => m.id === id);
    if (idx === -1) return null;

    const [removed] = cms.mediaLibrary.splice(idx, 1);
    const unlinkedLocations = unlinkMediaReferencesInSnapshot(cms, removed.url);

    // Safely delete uploaded file on disk only if inside public/uploads/
    if (removed.sourceType === "upload") {
      const uploadPrefix = removed.url.startsWith("/api/uploads/")
        ? "/api/uploads/"
        : removed.url.startsWith("/uploads/")
        ? "/uploads/"
        : null;
      if (uploadPrefix) {
        const relativeName = removed.url.slice(uploadPrefix.length);
        const safeName = path.basename(relativeName);
        if (safeName && safeName === relativeName && safeName !== "." && safeName !== "..") {
          const uploadsRoot = path.resolve(UPLOADS_DIR);
          const resolvedPath = path.resolve(uploadsRoot, safeName);
          if (resolvedPath.startsWith(uploadsRoot + path.sep)) {
            await unlink(resolvedPath).catch(() => undefined);
          }
        }
      }
    }

    await writeCmsFileAtomic(cms);
    revalidateCms();
    return { deleted: removed, unlinkedLocations };
  });
}
