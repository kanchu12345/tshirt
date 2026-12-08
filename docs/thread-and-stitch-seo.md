# Thread & Stitch - Phase 5 SEO, Sitemap, Robots & Schema Audit

**Project:** Thread & Stitch (`H:\web developments\tshrits`)
**Location:** Galwila Road, Homagama, Sri Lanka
**Credits / Author:** Infinite Web Design (`https://infiniteweb.dev/`)
**Date:** 2026-12-08
**Verification:** `npx tsc --noEmit` exited with code `0` (zero TypeScript errors)

---

## 1. Executive Summary

Phase 5 audited and refined all Next.js App Router metadata (`generateMetadata`), JSON-LD structured data, `src/app/robots.ts`, `src/app/sitemap.ts`, and leftover placeholder references across `src/`. Every storefront route now derives metadata 100% dynamically from `getCmsSnapshot()`, includes OpenGraph and Twitter cards with resolved absolute image URLs, avoids duplicate `| Thread & Stitch` title suffixes, disallows `/admin`, `/admin/`, and `/api/` from crawling and indexing, and emits `WebSite`, `ClothingStore`, `LocalBusiness`, and `Organization` JSON-LD anchored to `Galwila Road, Homagama, Sri Lanka` and `Infinite Web Design`.

---

## 2. Files Created & Updated

| File | Purpose / Changes |
| --- | --- |
| `src/lib/seo.ts` | Added shared SEO utilities: `getMetadataBaseUrl()`, `getSiteUrl()`, `toAbsoluteUrl()`, `sanitizeSeoText()` (normalizes whitespace and converts any `\u2014` em-dash to ` - `), and `buildPageMetadata()`. |
| `src/app/layout.tsx` | Updated `generateMetadata()` to read `siteSettings` (`brandName`, `seoDefaults`, `faviconUrl`) from `getCmsSnapshot()`, added `authors: [{ name: "Infinite Web Design", url: "https://infiniteweb.dev/" }]`, `creator`, `publisher`, `openGraph`, and `twitter`. Updated RootLayout JSON-LD to an `@graph` containing `["ClothingStore", "LocalBusiness", "Organization"]` (`Galwila Road, Homagama, Sri Lanka`, dynamic `priceRange`, `openingHours`, `sameAs`, `contactPoint`, `creator: Infinite Web Design`) and `WebSite` (with `SearchAction` and `creator: Infinite Web Design`). |
| `src/app/admin/layout.tsx` | Added `robots: { index: false, follow: false }` metadata covering `/admin`, `/admin/login`, and all dashboard sub-routes. |
| `src/app/robots.ts` | Explicitly disallows `/admin`, `/admin/`, `/api/`, `/cart`, `/checkout`, `/*?*sort=`, and `/*?*q=`; allows `/` and `/sitemap.xml`; declares `sitemap: "${baseUrl}/sitemap.xml"`. |
| `src/app/sitemap.ts` | `force-dynamic` sitemap powered by `getCmsSnapshot()` and `getSiteUrl()`. Includes all 9 public static routes plus all visible `cms.categories` (`/shop/[slug]`) and `cms.products` (`/products/[slug]`) with safe `lastModified` dates. |
| `src/app/page.tsx` | Uses `buildPageMetadata()` with `canonicalPath: "/"` and `siteSettings.seoDefaults` (prevents duplicate brand suffix on homepage title). |
| `src/app/shop/page.tsx` | Uses `buildPageMetadata()` with `canonicalPath: "/shop"` and `cms.homeSections.categoriesHeading`. |
| `src/app/shop/[category]/page.tsx` | Uses `buildPageMetadata()` with `cat.seoTitle`, `cat.seoDescription`, `cat.imageUrl`, and `BreadcrumbList` JSON-LD using `getSiteUrl()` and `sanitizeSeoText()`. |
| `src/app/products/[slug]/page.tsx` | Replaced em-dash in fallback product description, added `buildPageMetadata()` with `product.imageUrl`, resolved `productJsonLd.image` (`imageUrl` + `galleryImages`) via `toAbsoluteUrl()`, and sanitized `Product` + `BreadcrumbList` JSON-LD strings. |
| `src/app/about/page.tsx` | Uses `buildPageMetadata()` with `cms.pages.about` (`heading`, `subtitle`, `bannerImageUrl`). |
| `src/app/contact/page.tsx` | Uses `buildPageMetadata()` with `cms.pages.contact` and sanitized `FAQPage` JSON-LD. |
| `src/app/custom-orders/page.tsx` | Uses `buildPageMetadata()` with `cms.pages.customOrders`. |
| `src/app/faq/page.tsx` | Uses `buildPageMetadata()` with `cms.pages.faq` and sorted, sanitized `FAQPage` JSON-LD. |
| `src/app/gallery/page.tsx` | Uses `buildPageMetadata()` with `cms.pages.gallery`. |
| `src/app/get-a-quote/page.tsx` | Uses `buildPageMetadata()` with `cms.pages.getAQuote`. |
| `src/app/size-guide/page.tsx` | Uses `buildPageMetadata()` with `cms.pages.sizeGuide`. |
| `src/lib/config.ts` | Replaced stale `ceylonteeco.lk`, `Ceylon Tee Co.`, and `Infinite Design` values with `https://threadandstitch.lk`, `Thread & Stitch`, and `Infinite Web Design`. |

---

## 3. Metadata & Structured Data Verification

### 3.1 Root Metadata (`src/app/layout.tsx`)
- **Metadata Base:** `process.env.NEXT_PUBLIC_SITE_URL || "https://threadandstitch.lk"`
- **Title Template:** `%s | Thread & Stitch` (dynamic `siteSettings.brandName`); `buildPageMetadata()` uses `{ absolute: rawTitle }` whenever a CMS title already contains the brand name to avoid duplicate brand suffixes.
- **Author & Creator Attribution:**
  - `authors: [{ name: authorName, url: authorUrl }]` -> defaults to `Infinite Web Design` and `https://infiniteweb.dev/` (or CMS `siteSettings.seoDefaults.authorName` / `authorUrl`). Next.js App Router renders `<link rel="author" href="https://infiniteweb.dev/" />` and `<meta name="author" content="Infinite Web Design" />`.
  - `creator: authorName` and `publisher: brandName`.
- **OpenGraph & Twitter:** Locale `en_LK`, `summary_large_image`, dynamic title, description, canonical URL, and `og:image` from `siteSettings.seoDefaults.ogImageUrl` (or per-route banner/category/product image).

### 3.2 JSON-LD Coverage
- **Global (`src/app/layout.tsx`):**
  - `ClothingStore`, `LocalBusiness`, `Organization` (`@id: "${siteUrl}/#organization"`):
    - `address`: `Galwila Road, Homagama, Sri Lanka` (`addressLocality: Homagama`, `addressRegion: Western Province`, `addressCountry: LK`)
    - `telephone`, `email`, `priceRange` (computed from visible `cms.products`), `currenciesAccepted: LKR`, `openingHours: Mo-Sa 09:00-18:30`, `sameAs`, `contactPoint`, and `creator: { "@type": "Organization", name: "Infinite Web Design", url: "https://infiniteweb.dev/" }`.
  - `WebSite` (`@id: "${siteUrl}/#website"`):
    - `name`, `url`, `description`, `inLanguage: en-LK`, `publisher`, `creator` (`Infinite Web Design`), and `potentialAction` (`SearchAction` targeting `/shop?q={search_term_string}`).
- **Category Pages (`src/app/shop/[category]/page.tsx`):** `BreadcrumbList` (`Home -> Shop -> Category`).
- **Product Pages (`src/app/products/[slug]/page.tsx`):** `Product` (with absolute image URLs, SKU, Brand, material, LKR `Offer` linked to `#organization`) and `BreadcrumbList`.
- **Contact & FAQ Pages (`src/app/contact/page.tsx`, `src/app/faq/page.tsx`):** `FAQPage` built from sorted CMS `faqs`.

### 3.3 Robots & Sitemap
- **`src/app/robots.ts`:**
  - Allows `/` and `/sitemap.xml` for `userAgent: "*"`
  - Disallows `/admin`, `/admin/`, `/api/`, `/cart`, `/checkout`, `/*?*sort=`, `/*?*q=`
  - Declares `sitemap: "${baseUrl}/sitemap.xml"`
- **`src/app/sitemap.ts`:**
  - Reads live `getCmsSnapshot()` (`force-dynamic`), never `catalog.json` or `ceylonteeco.lk`.
  - Emits `/`, `/shop`, `/custom-orders`, `/get-a-quote`, `/gallery`, `/size-guide`, `/about`, `/contact`, `/faq`, plus all visible `cms.categories` and `cms.products`.
- **Admin Noindex (`src/app/admin/layout.tsx` & `src/app/checkout/page.tsx`):**
  - Both `/admin/*` and `/checkout` set `robots: { index: false, follow: false }`.

---

## 4. Leftover & TypeScript Checks

1. **Zero Leftover Brand / Domain Strings in `src/` and `docs/thread-and-stitch-seed-content.json`:**
   - Searched `src\` and `docs\thread-and-stitch-seed-content.json` for `Ceylon Tee`, `ceylonteeco`, and `catalog.json`: **0 matches**.
   - Note: `package.json` still has `"name": "ceylon-tee-co"` and legacy reference artifacts (`data/catalog.json`, `data/contracts.ts`, `docs/03-copy-content.json`) remain untouched outside active SEO/runtime paths (`src/components/ui/TeePreview.tsx` imports only `type { TeeFit }` from `src/lib/copy.ts`).
2. **Zero Em-Dashes (`\u2014`) in SEO Metadata / JSON-LD:**
   - Searched `src\app`, `src\lib\seo.ts`, and `docs\thread-and-stitch-seed-content.json` for literal em-dash characters: **0 matches**.
   - `sanitizeSeoText()` in `src/lib/seo.ts` also normalizes any future em-dash saved via CMS admin before rendering metadata or JSON-LD.
3. **TypeScript Verification:**
   - Ran `npx tsc --noEmit` after final edits -> exited with code `0` (zero errors).

---

## 5. Unverified / Post-Deploy Checks

- Production `npm run build` and live HTTP checks against `https://threadandstitch.lk/robots.txt`, `https://threadandstitch.lk/sitemap.xml`, and Google Rich Results Test were not run in this audit turn and should be verified after deployment.
