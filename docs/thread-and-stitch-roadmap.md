# Thread & Stitch — Agency Project Roadmap & Task Breakdown

- **Project Name:** Thread & Stitch (100% Admin-Editable Next.js + Tailwind CMS)
- **Workspace:** `H:\web developments\tshrits`
- **Location:** Galwila Road, Homagama, Sri Lanka
- **Template Reference:** `https://tshirt.lk/`
- **Color Palette Reference:** `https://kanchu12345.github.io/business-bay/index.html`
- **Footer & SEO Attribution:** `Design by Infinite Web Design` (`https://infiniteweb.dev/`)
- **Document Owner:** Project Manager
- **Date:** 2026-12-07
- **Status:** Phase 1 Complete (Codebase Audited & Roadmap Published)

---

## 1. Executive Summary & Client Requirements

This roadmap governs the transformation and rebuild of the existing storefront scaffold in `H:\web developments\tshrits` into **Thread & Stitch**, a 100% admin-editable Next.js + Tailwind CSS e-commerce and custom T-shirt printing platform tailored to the Sri Lankan market.

### Locked Client Requirements
1. **Template Parity (`https://tshirt.lk/`):** Mirror the full layout architecture, homepage and inner page sections, retail/custom product & printing service structure, and custom T-shirt printing quote/ordering workflow of `tshirt.lk`.
2. **Brand Identity & Location:**
   - **Brand Name:** **Thread & Stitch**
   - **Physical Address / Location:** **Galwila Road, Homagama**, Sri Lanka
   - **Currency & Contact:** LKR (`Rs.`), Sri Lankan `07X` mobile validation & WhatsApp ordering (`074 113 4881` / `94741134881` unless updated by client in Admin).
3. **Exact Color Palette (Business Bay Reference):**
   - **Midnight Navy:** `#06142B`
   - **Brand Navy:** `#002048`
   - **Royal Cobalt:** `#004A99`
   - **Sky Accent:** `#56B4F9`
   - **Metallic Silver:** `#B8C2CC`
   - **Clean White / Light Surface:** `#FFFFFF` / `#F8FAFC`
4. **100% Admin-Editable CMS (Zero Hardcoded Text or Images):**
   - Every single text string, heading, subheading, badge, CTA button, navigation link, footer column, product, category, print service/tier, testimonial, FAQ, contact detail, SEO metadata field, **and every image** (hero banners, category covers, product galleries, custom print samples, brand logo, OG image) across the entire website must be **editable, updatable, and deletable from an Admin Panel (`/admin`)**.
   - Must support both **image file upload** (local/object storage) and **image URL management** via a centralized Media Library.
5. **Footer & SEO Attribution:**
   - Visible footer credit: **`Design by Infinite Web Design`** linking to `https://infiniteweb.dev/`.
   - Structured JSON-LD (`creator` / `author` / `publisher` attribution where appropriate) and `<meta name="author">` referencing **Infinite Web Design** (`https://infiniteweb.dev/`).

---

## 2. Current Codebase Audit (`H:\web developments\tshrits`) & Gap Analysis

### 2.1 What Already Exists (Verified)
An earlier static/JSON-backed storefront scaffold (**Ceylon Tee Co.**) exists in the workspace:

- **Tech Stack & Config (`package.json`, `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`):**
  - Next.js `^15.1.6` (App Router), React `^19.0.0`, Tailwind CSS `^3.4.17`, TypeScript `^5.7.3`, `lucide-react` `^0.469.0`.
  - Scripts: `dev`, `build`, `start`, `lint`, `typecheck`.
  - `next.config.ts` sets `images: { unoptimized: true }`.
  - `tailwind.config.ts` maps semantic CSS variable tokens (`canvas`, `surface`, `subtle`, `ink`, `text.*`, `accent.*`, `border.*`, `status.*`).
  - `.env.example` contains placeholders for `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_BRAND_NAME`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_CURRENCY`, SMTP/upload vars, and PayHere vars.
- **Git State:** `git init` has been run on `main`, with **no commits yet** (all current files are untracked).
- **App Routes (`src/app/`):**
  - Pages: `/` (`page.tsx`), `/shop`, `/shop/[category]`, `/products/[slug]`, `/custom-orders`, `/size-guide`, `/about`, `/contact`, `/faq`, `/cart`, `/checkout`.
  - SEO files: `src/app/robots.ts`, `src/app/sitemap.ts`.
  - **Missing:** `src/app/api/**` (no API route handlers exist) and `src/app/admin/**` (no Admin UI exists).
- **Components & State (`src/components/`, `src/context/`, `src/lib/`):**
  - Layout: `AnnouncementBar.tsx`, `SiteHeader.tsx`, `MobileNavDrawer.tsx`, `SiteFooter.tsx`.
  - Storefront: `ProductCard.tsx`, `ProductDetailClient.tsx`, `ShopCatalogClient.tsx`, `CustomOrdersClient.tsx`, `CheckoutClient.tsx`, `ContactFaqClient.tsx`, `SizeGuidePageClient.tsx`, `CartDrawer.tsx`, `QuickViewModal.tsx`, `SizeGuideModal.tsx`, `SizePillSelector.tsx`, `TeePreview.tsx` (SVG tee mockup), `ToastBanner.tsx`.
  - State & Libs: `StoreContext.tsx` (localStorage cart key `ceylon_tee_cart_v1`), `config.ts`, `copy.ts`, `format.ts`.
- **Data & Legacy Docs (`data/`, `docs/`):**
  - `data/contracts.ts` (546 lines of TypeScript contracts for products, orders, custom quotes, Sri Lanka districts, `07X` regexes, integer LKR rules).
  - `data/catalog.json` (919 lines of Ceylon Tee Co. seed data).
  - Legacy Ceylon Tee Co. planning docs: `docs/PROJECT_PLAN.md`, `docs/00-devops-plan.md`, `docs/01-research.md`, `docs/02-ui-ux-spec.md`, `docs/03-copy-content.json`, `docs/03-copy-guide.md`, `docs/04-seo-spec.md`, `docs/05-backend-api.md`, `docs/06-qa-test-plan.md`.

### 2.2 Critical Gaps Against Thread & Stitch Requirements

| Area | Current State in `H:\web developments\tshrits` | Required for Thread & Stitch |
| --- | --- | --- |
| **Brand & Location** | Brand is `Ceylon Tee Co.` (`ceylonteeco.lk`); JSON-LD address in `layout.tsx` says `Colombo`. | Rebrand completely to **Thread & Stitch**, **Galwila Road, Homagama**, Sri Lanka. |
| **Template Structure** | Generic minimal tee storefront layout. | Mirror full layout, section hierarchy, product/service structure, and custom T-shirt printing workflow of `https://tshirt.lk/`. |
| **Color Palette** | Warm streetwear palette (`#FAF9F6`, `#111214`, `#C8553D`) in `src/app/globals.css`. | Replace tokens with exact Business Bay palette: `#06142B`, `#002048`, `#004A99`, `#56B4F9`, `#B8C2CC`, `#FFFFFF`, `#F8FAFC`. |
| **Content Editability** | Static import (`import copyData from "../../docs/03-copy-content.json"`) + hardcoded JSX strings (`SiteHeader.tsx` `DESKTOP_NAV`, `SiteFooter.tsx` `FOOTER_COLUMNS`, `page.tsx` `FABRIC_PILLARS` & `bestsellerSlugs`, `copy.ts` `CATEGORY_MAP`, `layout.tsx` metadata). | **0% hardcoded text.** Every string, section, nav item, footer link, product, category, service, testimonial, FAQ, and contact field served dynamically from CMS API/storage and editable in `/admin`. |
| **Image Management** | No `public/uploads/` or media manager; products use inline SVG mockups (`TeePreview.tsx`). | **0% hardcoded images.** Full Media Library + image upload (`multipart/form-data`) & external URL support, assignable to logo, hero slides, categories, products, print services, and sections from `/admin`. |
| **Backend & Persistence** | `src/app/api/` is empty/non-existent; `docs/05-backend-api.md` has no Admin CMS, Auth, or Media endpoints. | Build full CMS CRUD APIs, Admin Auth (session cookie/JWT), Media Upload/Delete APIs, Order/Quote/Inquiry APIs, and `revalidatePath`/`revalidateTag` cache busting. |
| **Admin Panel** | None exists. | Full `/admin` CMS dashboard: Site Settings & Branding, Navigation/Footer, Homepage Section Builder, Products & Categories, Custom Print Tiers, Testimonials & FAQs, Media Library, Orders & Quotes Inbox. |
| **Footer & SEO Credit** | `SiteFooter.tsx` renders `Design by Infinite Design`; `layout.tsx` lacks `Infinite Web Design` author/creator schema. | Footer displays `Design by Infinite Web Design` (`https://infiniteweb.dev/`); metadata & JSON-LD include `Infinite Web Design` attribution and Homagama `ClothingStore`/`LocalBusiness` data. |

---

## 3. Target CMS Architecture (100% Dynamic & Admin-Editable)

To guarantee **zero hardcoded text or images**, all public pages must read from a unified CMS store (`CmsSnapshot`), editable via `/admin`:

1. **CMS Domain Entities (All CRUD via `/admin` & `/api/admin/*`):**
   - `siteSettings`: Brand name, tagline, logo image (`mediaId`/URL), favicon, announcement bar items, phone/WhatsApp, email, physical address (`Galwila Road, Homagama`), Google Maps link/embed, social links, shipping fees/thresholds, bank transfer details, footer credit (`Design by Infinite Web Design` + URL), default SEO metadata.
   - `navigation`: Header links, mobile CTA, footer columns & links (all add/edit/reorder/delete).
   - `homeSections`: Ordered, toggleable, editable sections mirroring `https://tshirt.lk/` (Hero slider/banner, Trust/USP strip, Categories showcase, Featured/Bestselling products, Custom Printing Services & Process steps, Bulk/Corporate highlight, Client/Brand portfolio gallery, Testimonials, Home FAQ preview, Final WhatsApp CTA banner).
   - `categories`: Name, slug, description, cover image, display order, visibility, SEO title/description.
   - `products`: Name, slug, SKU, categoryId, badge, pricing (LKR + compare-at), GSM/fabric specs, fit, descriptions, highlights, color variants (each with gallery images from Media Library + `XS`–`XXL` stock), customizability flags.
   - `customPrintServices`: Garment blanks, print methods (Screen Print, DTF, Embroidery, Sublimation — aligned to `tshirt.lk` audit), tier pricing rules, sample images, placements, MOQ.
   - `testimonials`: Author name, company/role, rating, quote text, avatar/photo, featured toggle.
   - `faqs`: Question, answer, category (`Ordering`, `Custom Printing`, `Sizing`, `Delivery`, `Returns`), display order.
   - `pagesContent`: Dynamic CMS content & images for `/about`, `/custom-orders`, `/size-guide`, `/contact`, `/shop`, `/checkout`.
   - `mediaLibrary`: Uploaded images (`public/uploads/...` or configured object storage) and external image URLs with alt text, dimensions, mime type, and usage references.
   - `ordersAndQuotes`: View/update status of retail COD/Bank orders, custom print quotes, and contact inquiries.

---

## 4. Phased Agency Roadmap & Bot Task Breakdown

Each agent must work strictly within their specialized role, wait for upstream deliverables, and output their artifacts into `H:\web developments\tshrits\`.

### Execution Pipeline Overview
```
[Phase 1: PM] -> [Phase 2: Web Researcher] -> [Phase 3: UI/UX Designer & Copywriter]
      -> [Phase 4: Backend Dev] -> [Phase 5: Frontend Dev]
      -> [Phase 6: SEO Specialist] -> [Phase 7: QA Tester] -> [Phase 8: DevOps Engineer]
```

---

### Phase 1: Project Planning & Audit — **Project Manager** (Done)
- **Deliverable:** `H:\web developments\tshrits\docs\thread-and-stitch-roadmap.md`
- **Completed:** Audited `package.json`, `src/`, `data/`, `docs/`, and git status; defined 100% CMS scope, Business Bay palette mapping, and phased bot handoffs.

---

### Phase 2: Template & Brand Reference Research — **Web Researcher**
- **Upstream Dependency:** Phase 1 Roadmap (`docs/thread-and-stitch-roadmap.md`).
- **Assigned Bot:** `Web Researcher` (`bb150331-5b3c-4866-95c2-de6e55670bb9`)
- **Deliverable:** `H:\web developments\tshrits\docs\thread-and-stitch-research.md`
- **Tasks:**
  1. Perform a full structural teardown of **`https://tshirt.lk/`**:
     - Header/navigation structure, top bar, search/cart/account triggers.
     - Exact homepage section sequence, layout grids, hero style, product/service cards, custom printing workflow, bulk order process, trust badges, gallery/portfolio, testimonials, FAQ, and footer layout.
     - Retail product catalog structure vs. custom printing & corporate bulk flow.
  2. Inspect **`https://kanchu12345.github.io/business-bay/index.html`** to document exact color usage hierarchy (backgrounds, dark navy nav/hero/footer blocks, cobalt CTAs, sky accents, metallic silver borders/subtitles, clean white/slate cards, contrast pairings).
  3. Document local **Homagama / Colombo Sri Lanka** market context (delivery expectations from Galwila Road, Homagama, pickup option, COD/Bank Transfer/WhatsApp norms).
- **Acceptance Criteria:** Complete section-by-section blueprint of `tshirt.lk` + Business Bay color application matrix ready for UI/UX Designer and Copywriter.

---

### Phase 3: Design System & Dynamic Seed Content (Parallel) — **UI/UX Designer** & **Copywriter**
- **Upstream Dependency:** `docs/thread-and-stitch-research.md` (Phase 2).

#### 3A. **UI/UX Designer** (`cfef7ebe-c625-4ac1-957d-75572e5c1ee8`)
- **Deliverable:** `H:\web developments\tshrits\docs\thread-and-stitch-ui-ux.md`
- **Tasks:**
  1. **Color Token Mapping (Business Bay Palette):** Map `#06142B` (Midnight Navy), `#002048` (Brand Navy), `#004A99` (Royal Cobalt), `#56B4F9` (Sky Accent), `#B8C2CC` (Metallic Silver), `#FFFFFF` & `#F8FAFC` into Tailwind CSS variables (`globals.css` + `tailwind.config.ts`) with WCAG AA contrast verification for all text/button states.
  2. **`tshirt.lk` Layout & Wireframe Spec:** Design responsive mobile-first wireframes (`360px`, `390px`, `412px` Android, `768px` tablet, `1280px+` desktop) mirroring `tshirt.lk`'s storefront sections, product detail page, and custom T-shirt printing builder/quote flow.
  3. **CMS Field-Mapping Spec:** Annotate **every single text block and image slot** across every page with its CMS key so Frontend Dev leaves zero hardcoded content.
  4. **Admin Panel (`/admin`) UX Spec:** Design clean, mobile-usable Admin dashboard layout (Sidebar + Sections Editor, Product/Category CRUD modals/forms, Drag/Order controls, Image Upload + URL Media Picker modal, Live Preview link, Order/Quote status tables).

#### 3B. **Copywriter** (`1b6d3605-ffe0-48a9-b522-f2cd3ddc725b`)
- **Deliverable:** `H:\web developments\tshrits\docs\thread-and-stitch-seed-content.json`
- **Tasks:**
  1. Rewrite and expand all storefront copy into **Thread & Stitch** brand voice (zero references to `Ceylon Tee Co.`), anchored to **Galwila Road, Homagama, Sri Lanka** (factory/studio pickup + islandwide delivery).
  2. Populate complete structured seed JSON matching every section identified in `tshirt.lk` research: announcements, nav/footer, hero slides, USP pillars, categories, retail + blank/custom products, print methods, bulk tiers, testimonials, FAQs, About/Workshop story, Contact details, and `Design by Infinite Web Design` attribution.
  3. Include placeholder image metadata (`alt`, recommended aspect ratio, default stock/sample paths or clean generated/fallback placeholders) for every image slot so the Media Library starts populated and replaceable.

---

### Phase 4: Backend CMS, Auth & Media APIs — **Backend Dev**
- **Upstream Dependencies:** `docs/thread-and-stitch-ui-ux.md` & `docs/thread-and-stitch-seed-content.json` (Phase 3).
- **Assigned Bot:** `Backend Dev` (`b3122542-c745-4229-8ac0-f812ee049926`)
- **Deliverables:**
  - Updated `H:\web developments\tshrits\data\contracts.ts`
  - Persistent CMS data store (`data/cms-db.json` + repository abstraction ready for SQLite/Postgres/Blob if needed) seeded from `docs/thread-and-stitch-seed-content.json`
  - API Route Handlers under `H:\web developments\tshrits\src\app\api\**`
  - `H:\web developments\tshrits\docs\thread-and-stitch-backend.md`
- **Tasks:**
  1. **CMS Read & Cache Layer:** Server-side CMS loader (`src/lib/cms.ts`) + public `GET /api/cms` (or granular `GET /api/products`, `GET /api/site`) with Next.js `revalidatePath`/`revalidateTag` on every Admin mutation so edits reflect immediately on the live site.
  2. **Admin Authentication:** `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/session` using secure `HttpOnly` signed session cookie + env credentials (`ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH` / `ADMIN_SESSION_SECRET`). Middleware / route guard protecting all `/api/admin/**` and `/admin/**` mutations.
  3. **100% Admin CRUD APIs:**
     - `GET/PUT /api/admin/site` (brand, Homagama address, WhatsApp, colors/theme overrides if desired, shipping, bank details, footer credit, SEO defaults).
     - `GET/PUT /api/admin/navigation` (header nav, mobile CTA, footer columns & links).
     - `GET/PUT /api/admin/sections` (homepage & inner page sections text, CTAs, ordering, visibility, image assignments).
     - `GET/POST /api/admin/products` & `GET/PATCH/DELETE /api/admin/products/[id]`.
     - `GET/POST /api/admin/categories` & `GET/PATCH/DELETE /api/admin/categories/[id]`.
     - `GET/POST /api/admin/testimonials` & `PATCH/DELETE /api/admin/testimonials/[id]`.
     - `GET/POST /api/admin/faqs` & `PATCH/DELETE /api/admin/faqs/[id]`.
     - `GET/PUT /api/admin/print-services` (custom printing methods, garment blanks, tier pricing).
  4. **Media / Image Management API:**
     - `GET /api/admin/media` (list uploaded & URL-registered images).
     - `POST /api/admin/media/upload` (`multipart/form-data` image upload with MIME/size validation — PNG, JPG, WebP, SVG — saved to `public/uploads/` or configurable storage adapter).
     - `POST /api/admin/media/url` (register external image URL with alt text).
     - `DELETE /api/admin/media/[id]` (safe delete + reference check/cleanup).
  5. **Storefront Transaction APIs:**
     - `POST /api/orders` (zero-trust server LKR calculation, `07X` phone validation, WhatsApp summary URL, order persistence).
     - `POST /api/custom-quotes` (custom T-shirt print quote estimator + artwork file upload support).
     - `POST /api/contact` (contact & exchange inquiry persistence).
     - `GET/PATCH /api/admin/orders`, `GET/PATCH /api/admin/quotes`, `GET/PATCH /api/admin/inquiries`.

---

### Phase 5: Dynamic Storefront & Admin CMS UI — **Frontend Dev**
- **Upstream Dependencies:** `docs/thread-and-stitch-ui-ux.md`, `docs/thread-and-stitch-seed-content.json`, and Phase 4 Backend APIs/contracts.
- **Assigned Bot:** `Frontend Dev` (`a8daa172-4377-4117-be0e-34d8968637b8`)
- **Deliverables:** Updated `src/app/**`, `src/components/**`, `src/lib/**`, `src/context/**`
- **Tasks:**
  1. **Apply Business Bay Color System:** Update `src/app/globals.css` and `tailwind.config.ts` with exact `#06142B`, `#002048`, `#004A99`, `#56B4F9`, `#B8C2CC`, `#FFFFFF`, `#F8FAFC` tokens.
  2. **Mirror `tshirt.lk` Storefront (Zero Hardcoded Text or Images):**
     - Refactor `AnnouncementBar`, `SiteHeader`, `MobileNavDrawer`, `SiteFooter`, `HomePage`, `ShopCatalogClient`, `ProductDetailClient`, `CustomOrdersClient`, `SizeGuidePageClient`, `About`, `Contact`, `FAQ`, `Cart`, and `Checkout` to consume 100% live CMS data (`src/lib/cms.ts` / APIs) and real CMS-managed images (`next/image` or responsive `<img>` with fallback only when no image is set in Admin).
     - Remove all hardcoded `Ceylon Tee Co.` strings, hardcoded `DESKTOP_NAV`, hardcoded `FOOTER_COLUMNS`, hardcoded `FABRIC_PILLARS`, and hardcoded `bestsellerSlugs`.
     - Update `StoreContext.tsx` storage key to `thread_and_stitch_cart_v1`.
     - Ensure footer renders **`Design by Infinite Web Design`** linking to `https://infiniteweb.dev/` (editable via CMS `siteSettings` with default preserved).
  3. **Build Complete Admin Panel (`/admin`):**
     - `/admin/login` (clean Business Bay themed login screen).
     - `/admin` Dashboard & modular editors:
       - **Site & Brand Settings** (Logo upload/URL, Thread & Stitch name, Galwila Road Homagama address, WhatsApp/phone, shipping rates, bank details, footer credit).
       - **Header & Footer Navigation Editor** (add/edit/reorder/delete nav items & footer columns).
       - **Homepage & Page Sections Editor** (edit every headline, subheadline, badge, CTA label/link, hero slides, custom print process steps, and images).
       - **Products & Categories Manager** (full CRUD: create, edit, delete products, variants, color swatches, multi-image gallery from Media Picker, `XS`–`XXL` stock, LKR pricing).
       - **Custom Printing & Pricing Tiers Manager** (edit garment blanks, print methods, setup fees, MOQs, sample images).
       - **Testimonials & FAQs Manager** (full CRUD).
       - **Media Library** (drag-and-drop file upload, add by URL, copy URL, edit alt text, delete image).
       - **Orders, Custom Quotes & Inquiries Inbox** (view details, update status, open WhatsApp follow-up).
     - Include inline quick-feedback toasts and "View Live Site" links.

---

### Phase 6: Dynamic SEO & Attribution — **SEO Specialist**
- **Upstream Dependency:** Phase 5 Dynamic Storefront & CMS schema.
- **Assigned Bot:** `SEO Specialist` (`c59863a9-b821-4490-82f4-a0ff7d54f513`)
- **Deliverables:** `H:\web developments\tshrits\docs\thread-and-stitch-seo.md` + updates to `layout.tsx`, page `generateMetadata`, `sitemap.ts`, `robots.ts`
- **Tasks:**
  1. Wire `generateMetadata` on `layout.tsx` and all dynamic routes (`/shop/[category]`, `/products/[slug]`, `/custom-orders`, `/about`, `/contact`, `/faq`, `/size-guide`) to pull **100% from CMS** (admin-editable SEO titles, descriptions, OG images from Media Library) with sensible Homagama/Sri Lanka fallbacks.
  2. Update JSON-LD schemas:
     - `ClothingStore` / `LocalBusiness` for **Thread & Stitch** at **Galwila Road, Homagama, Western Province, LK**.
     - `WebSite` & `WebPage` schema including `creator` / `author`: `{ "@type": "Organization", "name": "Infinite Web Design", "url": "https://infiniteweb.dev/" }`.
     - Dynamic `Product` JSON-LD (LKR offers, stock status, CMS images) and `FAQPage` JSON-LD (from CMS FAQs).
  3. Update `src/app/robots.ts` to disallow `/admin/` and `/api/` in addition to `/cart` and `/checkout`.
  4. Update `src/app/sitemap.ts` to generate URLs dynamically from CMS categories and products (`force-dynamic` or revalidated).

---

### Phase 7: Functional, CMS & Android Mobile QA — **QA Tester**
- **Upstream Dependency:** Phases 4, 5, and 6 complete.
- **Assigned Bot:** `QA Tester` (`8e6d803d-9d39-4ac7-bbc8-e49b26ea5239`)
- **Deliverable:** `H:\web developments\tshrits\docs\thread-and-stitch-qa-report.md`
- **Tasks:**
  1. **Zero-Hardcode Audit:** Verify no residual `Ceylon Tee Co.` strings and verify that editing/deleting any text, product, category, testimonial, FAQ, nav item, contact detail, or image in `/admin` immediately updates the live storefront.
  2. **Image Upload & Media CRUD Test:** Upload local image, add image by URL, assign to Hero & Product, verify rendering, then delete and verify clean fallback/removal.
  3. **`tshirt.lk` Flow & Color Palette Audit:** Verify Business Bay hex palette (`#06142B`, `#002048`, `#004A99`, `#56B4F9`, `#B8C2CC`, `#FFFFFF`/`#F8FAFC`), custom T-shirt printing quote flow, cart drawer, checkout, and WhatsApp order message.
  4. **Responsive Android & Desktop Audit:** Test `360px`, `390px`, `412px` (Android), `768px`, and `1280px+` for zero horizontal overflow, >=44px touch targets, and usable `/admin` controls on mobile/tablet.
  5. **Security & Build Gate:** Verify unauthenticated requests to `/api/admin/**` (except login) return `401`, and run `npm run lint`, `npm run typecheck`, and `npm run build`.

---

### Phase 8: DevOps, Persistence & Deployment Readiness — **DevOps Engineer**
- **Upstream Dependency:** Phase 7 QA sign-off (`docs/thread-and-stitch-qa-report.md`).
- **Assigned Bot:** `DevOps Engineer` (`130050f8-d9c3-49bb-b17d-73adb16520ee`)
- **Deliverables:** `H:\web developments\tshrits\docs\thread-and-stitch-devops.md`, updated `.env.example`, `.github/workflows/ci.yml`, clean Git commit baseline
- **Tasks:**
  1. Update `.env.example` with `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET`, `MEDIA_STORAGE_DRIVER` (`local` / `vercel-blob` / `s3`), `SITE_URL` (`Thread & Stitch`), and Homagama defaults.
  2. Document hosting recommendation specifically for a **persistent CMS + image uploads** (Node.js VPS / Coolify / Railway / Vercel + external DB/Blob storage — noting that static export / GitHub Pages cannot run `/admin` CMS writes or `/api/admin/media/upload`, and serverless filesystems are ephemeral without Blob/S3).
  3. Add `.github/workflows/ci.yml` (`npm ci`, `lint`, `typecheck`, `build`).
  4. Verify `public/uploads/` handling in `.gitignore` (ignore runtime user uploads while keeping `.gitkeep` / default seed assets tracked) and create clean initial Git commit(s).

---

## 5. Milestones & Definition of Done

| Milestone | Gate / Deliverable | Owner |
| --- | --- | --- |
| **M1 — Roadmap** | `docs/thread-and-stitch-roadmap.md` approved | Project Manager |
| **M2 — Research** | `tshirt.lk` + Business Bay palette audit in `docs/thread-and-stitch-research.md` | Web Researcher |
| **M3 — Spec & Seed** | UI/UX + Admin spec (`docs/thread-and-stitch-ui-ux.md`) & Thread & Stitch seed JSON (`docs/thread-and-stitch-seed-content.json`) | UI/UX Designer & Copywriter |
| **M4 — CMS Backend** | Auth, CMS CRUD, Image Upload/URL APIs, Orders/Quotes APIs (`src/app/api/**`) | Backend Dev |
| **M5 — Storefront + Admin** | 100% dynamic storefront (Business Bay palette, `tshirt.lk` layout) + `/admin` panel | Frontend Dev |
| **M6 — SEO & Credit** | Dynamic CMS metadata, Homagama LocalBusiness + Infinite Web Design JSON-LD, `/admin` disallowed in `robots.ts` | SEO Specialist |
| **M7 — QA Sign-Off** | Zero hardcoded content, full Admin CRUD/image verification, Android `360px+` pass, `lint`/`typecheck`/`build` green | QA Tester |
| **M8 — Release Ready** | `.env.example`, CI pipeline, persistent storage/deploy runbook, Git commit baseline | DevOps Engineer |
