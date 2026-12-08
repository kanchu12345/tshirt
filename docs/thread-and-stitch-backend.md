# Thread & Stitch — Backend CMS, Auth, Media & Inquiries API Specification

- **Workspace:** `H:\web developments\tshrits`
- **Owner:** Backend Dev
- **Date:** 2026-12-08
- **Status:** Implemented & Typechecked (`npm install` and `npx tsc --noEmit` verified with 0 errors)

---

## 1. Architecture Overview

The Thread & Stitch backend powers a 100% admin-editable Next.js App Router storefront and `/admin` CMS dashboard with zero hardcoded storefront copy or media dependencies.

### Core Modules
- **`src/lib/cms-types.ts`**: Canonical TypeScript interfaces for `CmsSnapshot`, `CmsSiteSettings`, `CmsNavigation`, `CmsHomeSections`, `CmsCategory`, `CmsProduct`, `CmsHeroSlide`, `CmsMobilePromoCard`, `CmsTestimonial`, `CmsFaq`, `CmsClientLogo`, `CmsPagesContent`, `CmsMediaAsset`, `InquiryRecord`, and `AdminSessionPayload`.
- **`src/lib/cms.ts`**: Persistent JSON CMS store (`data/cms.json`) with:
  - **Auto-Seeding:** Automatically seeds `data/cms.json` from `docs/thread-and-stitch-seed-content.json` on first read if `data/cms.json` does not exist, and normalizes `mediaLibrary` and `pages.sizeGuide`.
  - **Serialized Atomic Writes:** All mutations run through an in-process async lock (`withCmsWriteLock`) and write atomically via a temporary file rename.
  - **Instant Cache Revalidation:** Every CMS mutation invokes `revalidatePath('/', 'layout')` via `revalidateCms()`.
  - **Server Helpers:** `getCmsSnapshot()`, `saveCmsSnapshot()`, `updateCmsSection()`, `updateCmsSettings()`, and full typed CRUD helpers for categories, products, hero slides/mobile promo cards, testimonials, FAQs, client logos, and media assets.
- **`src/lib/admin-auth.ts`**: HMAC-SHA256 signed HTTP-only cookie authentication (`ts_admin_session`) using `crypto.createHmac` and `crypto.timingSafeEqual`.
- **`src/lib/inquiries.ts`**: Persistent store (`data/inquiries.json`) for storefront quote requests and contact inquiries, featuring Sri Lankan `07X` mobile validation, server-side LKR bulk price range estimation, and pre-filled WhatsApp summary links.
- **`src/lib/api-helpers.ts`**: Shared response builders (`jsonOk`, `jsonError`), safe JSON parsing, `slugify`, `makeId`, Sri Lankan phone validation, and safe image URL validation.

---

## 2. Environment Variables (`.env.example`)

Configure these in `.env.local` (never commit real secrets to Git):

| Variable | Default / Example | Purpose |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | `https://threadandstitch.lk` | Canonical site base URL |
| `NEXT_PUBLIC_BRAND_NAME` | `"Thread & Stitch"` | Brand display fallback |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | `94741134881` | International WhatsApp number (no `+`) |
| `NEXT_PUBLIC_CURRENCY` | `LKR` | Store currency |
| `ADMIN_USERNAME` | `admin` | Admin portal login username |
| `ADMIN_PASSWORD` | `threadandstitch-admin-2026` | Admin portal password (**change before production**) |
| `ADMIN_SESSION_SECRET` | `change-this-to-a-long-random-32-plus-char-secret` | HMAC-SHA256 signing key (`openssl rand -hex 32` in prod) |
| `MEDIA_STORAGE_DRIVER` | `local` | Media upload driver (`local` writes to `public/uploads/`) |

> **Security Note:** If `ADMIN_PASSWORD` or `ADMIN_SESSION_SECRET` are omitted in non-production environments, safe development fallbacks are used so local development and QA run cleanly. Always set strong values in production (`NODE_ENV=production`).

---

## 3. Standard Response Envelope

All endpoints return JSON in a uniform envelope:

### Success (`200` / `201`)
```json
{
  "ok": true,
  "data": { ... }
}
```

### Error (`400` / `401` / `404` / `409` / `413` / `415` / `500`)
```json
{
  "ok": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable message",
    "details": [{ "field": "phone", "message": "Enter a valid Sri Lankan mobile number." }]
  }
}
```

---

## 4. Admin Authentication Endpoints

### `POST /api/admin/login`
- **Auth:** Public
- **Body:** `{ "username": "admin", "password": "..." }`
- **Behavior:** Constant-time comparison against `ADMIN_USERNAME` and `ADMIN_PASSWORD`. On match, issues an HMAC-SHA256 signed `HttpOnly`, `SameSite=Lax`, `Path=/` cookie (`ts_admin_session`, 7-day TTL; `Secure` automatically on HTTPS).
- **Response (`200`):** `{ "ok": true, "data": { "authenticated": true, "username": "admin", "expiresAt": "..." } }`
- **Errors:** `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`

### `POST /api/admin/logout`
- **Auth:** Public
- **Behavior:** Clears `ts_admin_session` cookie (`maxAge: 0`).
- **Response (`200`):** `{ "ok": true, "data": { "authenticated": false } }`

### `GET /api/admin/session`
- **Auth:** Public (reads & verifies `ts_admin_session` cookie)
- **Response (`200`):** `{ "ok": true, "data": { "authenticated": true, "username": "admin", "expiresAt": "..." } }` or `{ "ok": true, "data": { "authenticated": false } }`

---

## 5. CMS API Endpoints (`src/app/api/cms/...`)

> Every mutating request (`POST`, `PUT`, `PATCH`, `DELETE`) requires a valid `ts_admin_session` cookie (`401 UNAUTHORIZED` otherwise) and triggers `revalidatePath('/', 'layout')`.

### 5.1 Public Snapshot
- **`GET /api/cms`**
  - Returns the complete `CmsSnapshot` (`siteSettings`, `navigation`, `heroSlides`, `mobilePromoCards`, `homeSections`, `categories`, `products`, `clientLogos`, `testimonials`, `faqs`, `pages`, `mediaLibrary`). Auto-seeds `data/cms.json` if missing. Customer inquiries are kept separately in `data/inquiries.json` so no PII is exposed publicly.

### 5.2 Settings, Navigation, Home Sections & Inner Pages
- **`GET /api/cms/settings`** (Public)
  - Returns `{ siteSettings, navigation, homeSections, pages, updatedAt }`.
- **`PUT /api/cms/settings`** & **`PATCH /api/cms/settings`** (Admin Protected)
  - Deep-merges any subset of `{ siteSettings, navigation, homeSections, pages }` into `data/cms.json`.

### 5.3 Categories
- **`GET /api/cms/categories`** (Public, optional `?slug=<slug>`)
  - Returns categories sorted by `displayOrder`.
- **`POST /api/cms/categories`** (Admin Protected)
  - Body: `{ name, slug?, description?, imageUrl?, imageAlt?, subcategories?, displayOrder?, seoTitle?, seoDescription?, isVisible? }`
  - Validates unique `slug` (`409 CONFLICT` on duplicate).
- **`PUT /api/cms/categories`** (Admin Protected)
  - Body: `{ id, ...patch }`
- **`DELETE /api/cms/categories`** (Admin Protected)
  - Query `?id=<id>` or body `{ id }`.

### 5.4 Products
- **`GET /api/cms/products`** (Public)
  - Optional filters: `?category=<slug>`, `?slug=<slug>`, `?featured=true`, `?q=<search>`, `?includeHidden=true`.
- **`POST /api/cms/products`** (Admin Protected)
  - Body: `{ title, categorySlug, slug?, sku?, shortDescription?, description?, fabric?, gsm?, fit?, moq?, startingPriceLkr?, compareAtPriceLkr?, badge?, printMethods?, colors?, sizes?, imageUrl?, imageAlt?, galleryImages?, featured?, isVisible?, seoTitle?, seoDescription? }`
  - Validates unique `slug` (`409 CONFLICT` on duplicate).
- **`PUT /api/cms/products`** (Admin Protected)
  - Body: `{ id, ...patch }`
- **`DELETE /api/cms/products`** (Admin Protected)
  - Query `?id=<id>` or body `{ id }`.

### 5.5 Hero Slides & Mobile Promo Cards
- **`GET /api/cms/hero`** (Public)
  - Returns `{ heroSlides, mobilePromoCards }`.
- **`POST /api/cms/hero`** (Admin Protected)
  - Body: `{ target?: "heroSlide" | "mobilePromoCard", title, eyebrow?, subtitle?, ctaLabel?, ctaHref?, secondaryCtaLabel?, secondaryCtaHref?, imageUrl?, imageAlt?, displayOrder?, isVisible? }`
- **`PUT /api/cms/hero`** (Admin Protected)
  - Single item update: `{ id, target?, ...patch }`
  - Bulk replace/reorder: `{ heroSlides?: [...], mobilePromoCards?: [...] }`
- **`DELETE /api/cms/hero`** (Admin Protected)
  - Query `?id=<id>&target=heroSlide|mobilePromoCard` or body `{ id, target? }`.

### 5.6 Testimonials
- **`GET /api/cms/testimonials`** (Public, optional `?featured=true`)
- **`POST /api/cms/testimonials`** (Admin Protected) — requires `authorName`, `quote`.
- **`PUT /api/cms/testimonials`** (Admin Protected) — body `{ id, ...patch }`.
- **`DELETE /api/cms/testimonials`** (Admin Protected) — `?id=<id>` or body `{ id }`.

### 5.7 FAQs
- **`GET /api/cms/faqs`** (Public, optional `?category=<name>`)
- **`POST /api/cms/faqs`** (Admin Protected) — requires `question`, `answer`.
- **`PUT /api/cms/faqs`** (Admin Protected) — body `{ id, ...patch }`.
- **`DELETE /api/cms/faqs`** (Admin Protected) — `?id=<id>` or body `{ id }`.

### 5.8 Client Logos (`clientLogos`)
- **`GET /api/cms/clients`** (Public)
- **`POST /api/cms/clients`** (Admin Protected) — requires `name`, `imageUrl`.
- **`PUT /api/cms/clients`** (Admin Protected) — body `{ id, ...patch }`.
- **`DELETE /api/cms/clients`** (Admin Protected) — `?id=<id>` or body `{ id }`.

### 5.9 Media Library (Upload, Runtime Serving, External URL & Safe Delete)
- **`GET /api/uploads/[filename]`** (Public, `dynamic = "force-dynamic"`)
  - Runtime media serving endpoint for `next start` production builds (since Next.js only serves `public/` assets present at build time).
  - Safely resolves sanitized `basename` inside `public/uploads/`, prevents path traversal, sets the matching `Content-Type` (`image/png`, `image/jpeg`, `image/webp`, `image/svg+xml`, `image/gif`, `image/x-icon`) with `X-Content-Type-Options: nosniff`, and returns `200 OK` (or `404 NOT_FOUND` if missing/invalid).
- **`GET /api/cms/media`** (Public)
  - Returns all `mediaLibrary` assets sorted newest-first, each dynamically annotated with `usedIn: string[]` showing every CMS field referencing that asset's URL.
- **`POST /api/cms/media`** (Admin Protected)
  - **Multipart Upload (`Content-Type: multipart/form-data`):**
    - Fields: `file` (required, max `5 MB`, allowed: `.png`, `.jpg`, `.jpeg`, `.webp`, `.svg`, `.gif`, `.ico`), `alt` (optional).
    - Saves file with a collision-safe sanitized filename to `public/uploads/<timestamp>-<rand>-<name>.<ext>` and registers `/api/uploads/<filename>` in `mediaLibrary`.
  - **External URL Registration (`Content-Type: application/json`):**
    - Body: `{ "url": "https://...", "alt": "...", "filename": "..." }`
    - Validates `http://`, `https://`, or root-relative `/` URL (blocks `javascript:` / `data:` URIs).
- **`PUT /api/cms/media`** (Admin Protected)
  - Body: `{ id, alt?, filename? }` — updates alt text or display filename.
- **`DELETE /api/cms/media`** (Admin Protected)
  - Query `?id=<id>` (or body `{ id }`).
  - Optional `?dryRun=true`: returns `{ id, url, usedIn, canDelete: true }` without deleting so the Admin UI can display a reference warning modal.
  - On delete: removes the asset from `mediaLibrary`, unlinks every matching URL reference across `data/cms.json` (clearing image fields / removing from product `galleryImages[]` so zero broken `<img>` references remain), and safely deletes the underlying file inside `public/uploads/` when `sourceType === "upload"` (supporting both `/api/uploads/...` and legacy `/uploads/...` URLs).

---

## 6. Inquiries & Custom Quotes API (`/api/inquiries`)

Stored persistently in `data/inquiries.json`.

- **`GET /api/inquiries`** (Admin Protected — `401` if unauthenticated)
  - Optional query filters: `?id=<id>` (single inquiry lookup), `?type=quote|contact`, `?status=NEW|REVIEWING|QUOTED|IN_PRODUCTION|RESPONDED|COMPLETED|CANCELLED`, `?q=<search>`.
- **`POST /api/inquiries`** (Public — storefront Quote Request & Contact forms)
  - Supports both custom quote requests (`type: "quote"`, `category`, `garmentStyle`, `printMethod`, `placements`, `quantity` / `quantityRange`, `targetDate`, `deliveryCity`, `needsDesignHelp`, `artworkUrl`, `sizeBreakdown`, `productSlug`) and contact inquiries (`type: "contact"`, `topic`, `orderId`, `message`).
  - Validates `name` and Sri Lankan mobile (`07X` or `+947X` via `SL_MOBILE_REGEX`) + optional `email`.
  - Computes server-side LKR unit/total estimate range for quote submissions and builds a pre-filled `whatsappSummaryUrl`.
  - Returns `201` with `{ id, referenceNumber, status: "NEW", estimate?, whatsappSummaryUrl, ... }`.
- **`PATCH /api/inquiries`** (Admin Protected — `401` if unauthenticated)
  - Body: `{ id, status?, adminNotes? }`.
- **`DELETE /api/inquiries`** (Admin Protected — `401` if unauthenticated)
  - Query `?id=<id>` or body `{ id }`.

---

## 7. Server Usage Guide for Frontend & SEO

Server Components and `generateMetadata()` functions should read directly from `src/lib/cms.ts`:

```ts
import { getCmsSnapshot, listProducts, getProductBySlug } from "@/lib/cms";

export default async function Page() {
  const cms = await getCmsSnapshot();
  // Use cms.siteSettings, cms.navigation, cms.homeSections, cms.categories, etc.
}
```
