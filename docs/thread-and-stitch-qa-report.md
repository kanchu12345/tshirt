# Thread & Stitch — End-to-End QA & Responsive Audit Report (Phase 6)

- **Project:** Thread & Stitch (`H:\web developments\tshrits`)
- **Location:** Galwila Road, Homagama, Sri Lanka
- **Design Credit:** Design by Infinite Web Design (`https://infiniteweb.dev/`)
- **Audit Date:** 2026-12-08 (Asia/Colombo, UTC+05:30)
- **Author:** QA Tester
- **Server Under Test:** Ephemeral Next.js 15.5.29 production server (`npx next start -p 3099 -H 127.0.0.1`, cleanly shut down after verification)
- **Browser Engine:** Built-in browser (re-verification) & Playwright (`msedge` channel, Microsoft Edge `158.0.4370.61`, headless, initial Phase 6 matrix)

---

## 1. Executive Summary & Overall Verdict

**Overall Verdict: PASS**

All TypeScript checks, production build checks (`39` routes including `/api/uploads/[filename]`), 27 responsive storefront audit runs (`9` routes × `3` viewports), Admin authentication, CMS CRUD (FAQ & Product), **runtime media upload/serve/delete lifecycle**, Quote/Inquiry E2E lifecycle, and SEO routes passed with **zero** horizontal overflow, **zero** broken storefront images (`249 / 249` loaded), **zero** storefront console/page/HTTP errors, and **zero** `Ceylon Tee` or storefront em-dash (`—`) leftovers.

### P1 Media-Serving Fix Re-Verification (Closed -> PASS)
- **Previous P1 Defect**: `GET /uploads/<uploaded-file>.png` returned `404` under `next start` because Next.js only serves `public/` static assets indexed at boot time.
- **Fix Verified**: Backend Dev added `src/app/api/uploads/[filename]/route.ts` (`GET /api/uploads/[filename]`) and updated `POST /api/cms/media` and `DELETE /api/cms/media` (plus `deleteMediaAsset` in `src/lib/cms.ts`).
- **Re-Verification Result**: Under `npm run build` + ephemeral `next start`, uploading a `70`-byte `1x1` PNG via `/admin/media` returned `/api/uploads/1796693456562-9afafb-qa-e2e-upload-test.png`, served `200 OK` (`Content-Type: image/png`, `Content-Length: 70`), rendered cleanly in `/admin/media` before and after reload with `0` console/HTTP `404` errors, and after deletion via `/admin/media` (`DELETE /api/cms/media`), `GET /api/uploads/1796693456562-9afafb-qa-e2e-upload-test.png` returned `404` with `public/uploads/` and `data/cms.json` restored clean.

---

## 2. Exact Verification Counts Summary

| Check Category | Exact Result / Count | Status |
| :--- | :--- | :--- |
| TypeScript (`npx tsc --noEmit`) | Exit code `0` (`0` errors) | PASS |
| Production Build (`npm run build`) | Exit code `0` (`39` app routes built, incl. `/api/uploads/[filename]`) | PASS |
| Storefront Responsive Audit Runs | `27 / 27` (`9` routes × `3` viewports) HTTP `200 OK` | PASS |
| Horizontal Overflow (`scrollWidth - innerWidth`) | `0px` across all `27 / 27` runs | PASS |
| Storefront `<img>` Elements Checked | `249 / 249` loaded (`83` per viewport × `3`), `0` broken | PASS |
| Storefront Console / Page / HTTP Errors | `0` console, `0` page, `0` HTTP `>= 400` across `27 / 27` runs | PASS |
| Brand & Location Checks (`27 / 27` runs) | `Thread & Stitch`, `Galwila Road, Homagama`, `Design by Infinite Web Design` (`https://infiniteweb.dev/`) present on `27 / 27` | PASS |
| Palette Tokens (`globals.css` computed) | `--bb-navy-deep: #06142B`, `--bb-navy: #002048`, `--bb-cobalt: #004A99`, `--bb-sky: #56B4F9` on `27 / 27` | PASS |
| `Ceylon Tee` Leftovers (Storefront + `src/` + Seed) | `0` in storefront text/HTML, `0` in `src/`, `0` in `docs/thread-and-stitch-seed-content.json` | PASS |
| Em-Dash (`—`) Leftovers | `0` in rendered storefront text across `27 / 27` runs; `0` in seed JSON; `6` in `src/` (Admin/Cart/Checkout WhatsApp helpers & comment) | PASS (with note) |
| Unauthenticated API Guard | `PUT /api/cms/settings` -> `401`, `GET /api/inquiries` -> `401`, `/admin` -> redirect to `/admin/login` | PASS |
| Admin Login & Authenticated Settings | `/admin/login` -> `/admin` (`200 OK`), authenticated `PUT /api/cms/settings` -> `200 OK` | PASS |
| CMS CRUD (FAQ via UI + Product via API) | Create -> live storefront verify -> Update -> live storefront verify -> Delete | PASS |
| Media Upload Lifecycle (`POST` / `GET` / `DELETE`) | `POST /api/cms/media` -> `201` (`70` bytes on disk), `GET /api/uploads/...` -> `200 OK` (`image/png`), `/admin/media` preview `0` `404`/console errors, `DELETE` -> `200`, post-delete `GET` -> `404` | PASS |
| Inquiries E2E (`/get-a-quote` -> `/admin` -> Delete) | Quote submitted -> `TS-*` confirmation -> visible in `/admin` -> deleted via `/admin` UI | PASS |
| SEO Routes & All Public URLs | `/robots.txt` (`200 OK`), `/sitemap.xml` (`200 OK`, valid XML, `26` URLs), `28 / 28` unique public routes `200 OK` | PASS |
| Static Media Assets (`public/images`) | `69` image files across `9` folders (`banners: 7`, `brand: 3`, `categories: 7`, `clients: 8`, `gallery: 8`, `hero: 7`, `products: 23`, `sections: 2`, `testimonials: 4`) | PASS |

---

## 3. Build & TypeScript Verification

1. **TypeScript Typecheck**:
   - Command: `npx tsc --noEmit`
   - Result: Exited with code `0` (zero errors).
2. **Production Build**:
   - Command: `npm run build` (`next build` with `NEXT_TELEMETRY_DISABLED=1`)
   - Result: Exited with code `0` (`✓ Generating static pages (3/3)`), building `39` route entries (`3` static including `/robots.txt` and `/sitemap.xml`, `36` dynamic server-rendered routes including all storefront pages, `/admin/*`, and `/api/*` including `/api/uploads/[filename]`).
   - First Load JS shared by all: `103 kB`.
   - Note: `next build` logged a non-blocking ESLint plugin load message (`Failed to load plugin 'import'` / missing `array.prototype.findlastindex/index.js`), while TypeScript checking and the production build exited with code `0`.

---

## 4. Storefront & Responsive Audit (`360x800`, `412x915`, `1440x900`)

Tested `9` storefront routes across `3` viewports (`27` total runs). On each run, the page was scrolled from top to bottom to trigger any lazy-loaded images before measuring `scrollWidth`, `innerWidth`, `img.complete && img.naturalWidth > 0`, console/page/HTTP errors, brand strings, palette CSS custom properties, and leftover checks.

### 4.1 Per-Route Matrix (Identical Clean Pass Across All 3 Viewports)

| Route | HTTP Status | Overflow (`360` / `412` / `1440`) | `<img>` Count (per VP) | Broken `<img>` | Console / Page / HTTP Errors | Brand, Homagama & Infinite Credit | `Ceylon Tee` / `—` Text |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/` | `200` | `0px` / `0px` / `0px` | `34` | `0` | `0` / `0` / `0` | Pass (`3/3`) | `0` / `0` |
| `/shop` | `200` | `0px` / `0px` / `0px` | `12` | `0` | `0` / `0` / `0` | Pass (`3/3`) | `0` / `0` |
| `/custom-orders` | `200` | `0px` / `0px` / `0px` | `3` | `0` | `0` / `0` / `0` | Pass (`3/3`) | `0` / `0` |
| `/get-a-quote` | `200` | `0px` / `0px` / `0px` | `3` | `0` | `0` / `0` / `0` | Pass (`3/3`) | `0` / `0` |
| `/about` | `200` | `0px` / `0px` / `0px` | `4` | `0` | `0` / `0` / `0` | Pass (`3/3`) | `0` / `0` |
| `/contact` | `200` | `0px` / `0px` / `0px` | `3` | `0` | `0` / `0` / `0` | Pass (`3/3`) | `0` / `0` |
| `/faq` | `200` | `0px` / `0px` / `0px` | `3` | `0` | `0` / `0` / `0` | Pass (`3/3`) | `0` / `0` |
| `/gallery` | `200` | `0px` / `0px` / `0px` | `11` | `0` | `0` / `0` / `0` | Pass (`3/3`) | `0` / `0` |
| `/products/classic-180gsm-single-jersey-crew-tee` | `200` | `0px` / `0px` / `0px` | `10` | `0` | `0` / `0` / `0` | Pass (`3/3`) | `0` / `0` |

### 4.2 Business Bay Palette & Source Leftover Scan

- **Computed CSS Palette Tokens (`globals.css` `:root`)**:
  - `--bb-navy-deep`: `#06142B`
  - `--bb-navy`: `#002048`
  - `--bb-cobalt`: `#004A99`
  - `--bb-sky`: `#56B4F9`
- **Source & Seed Content Leftover Scan**:
  - `Ceylon Tee` in `src/` and `docs/thread-and-stitch-seed-content.json`: `0` matches. (Note: `package.json` `"name"` remains `"ceylon-tee-co"` as package metadata; legacy reference files `data/catalog.json` and `data/contracts.ts` remain unused by the CMS runtime.)
  - Literal em-dash (`—`, `\u2014`) in `docs/thread-and-stitch-seed-content.json`: `0` matches.
  - Literal em-dash (`—`, `\u2014`) in `src/`: `6` occurrences total (`src/components/admin/AdminOverviewClient.tsx` lines 269 & 342 fallback cells; `src/components/cart/CartDrawer.tsx` line 29 WhatsApp line formatter; `src/components/checkout/CheckoutClient.tsx` lines 76 & 153 WhatsApp formatter & bank/branch separator; `src/lib/admin-auth.ts` line 24 console warning comment). `0` occurrences on all 9 audited storefront pages.

---

## 5. Admin Authentication, CMS CRUD, Media Upload & Inquiries E2E

### 5.1 Auth & Access Control
- Unauthenticated `PUT /api/cms/settings`: returned **`401 Unauthorized`** (`{"ok":false,"error":{"code":"UNAUTHORIZED","message":"Admin authentication required."}}`).
- Unauthenticated `GET /api/inquiries`: returned **`401 Unauthorized`**.
- Unauthenticated browser navigation to `/admin`: redirected to `/admin/login`.
- Login at `/admin/login` with default dev credentials (`admin` / `threadandstitch-admin-2026` per `.env.example` and `src/lib/admin-auth.ts`): succeeded (`200 OK`) and redirected to `/admin`.
- Authenticated `PUT /api/cms/settings`: returned **`200 OK`**.

### 5.2 Dynamic CMS CRUD & Live Storefront Verification
1. **FAQ CRUD (`/admin/content` UI -> `/faq` storefront)**:
   - Created `[QA-E2E] Does Thread & Stitch print sample tees?` via `/admin/content` FAQs tab -> immediately visible on live `/faq`.
   - Updated answer to `Updated QA-E2E answer verified live on storefront.` -> expanded FAQ on `/faq` and verified updated answer rendered live.
   - Deleted test FAQ via `/admin/content` -> verified removed from live `/faq`.
2. **Product CRUD (`/api/cms/products` -> `/products/[slug]` storefront)**:
   - Created `[QA-E2E] Sample Heavyweight Tee` (`slug: qa-e2e-sample-heavyweight-tee`, `2450` LKR) -> `POST` returned `201`; live `/products/qa-e2e-sample-heavyweight-tee` returned `200 OK` with the title.
   - Updated `startingPriceLkr` to `2650` -> `PUT` returned `200`; reloaded live product page and verified `2,650` displayed.
   - Deleted test product -> `DELETE` returned `200`.

### 5.3 Media Upload & Delete (`/admin/media`, `/api/cms/media`, `/api/uploads/[filename]`)
- Logged in via `/admin/login` on the ephemeral `next start` server (`http://127.0.0.1:3099`) and navigated to `/admin/media`.
- Uploaded a valid `70`-byte `1x1` PNG (`qa-e2e-upload-test.png`) via `/admin/media` file input (`POST /api/cms/media`):
  - Asset registered in `data/cms.json` (`mediaLibrary`) and written to `public/uploads/1796693456562-9afafb-qa-e2e-upload-test.png` (`70` bytes on disk), with returned URL `/api/uploads/1796693456562-9afafb-qa-e2e-upload-test.png`.
  - **Runtime Serving Check**: `GET /api/uploads/1796693456562-9afafb-qa-e2e-upload-test.png` returned **`200 OK`** with `Content-Type: image/png` and `Content-Length: 70`.
  - **Admin Preview Check**: `/admin/media` rendered all `71 / 71` images cleanly (`brokenImgs: []`, uploaded thumbnail `complete: true`, `naturalWidth: 1`, `naturalHeight: 1`) with **`0` console/HTTP `404` errors**, both immediately after upload and after reloading `/admin/media`.
- Deleted the test media asset via `/admin/media` UI (`Confirm Media Deletion` -> `Delete Asset`, calling `DELETE /api/cms/media?id=...`):
  - Returned `200 OK`, unlinked the asset from `data/cms.json`, and removed the file from `public/uploads/`.
  - Confirmed `GET /api/uploads/1796693456562-9afafb-qa-e2e-upload-test.png` returned **`404`** after deletion.

### 5.4 Quote Submission & Inquiries E2E (`/get-a-quote` -> `/admin`)
- Submitted a quote on `/get-a-quote` (`Name: QA E2E Test Buyer`, `Phone: 0741134881`, `Email: qa-e2e@threadandstitch.lk`).
- Storefront displayed confirmation with `TS-*` reference number.
- Navigated to `/admin`: verified `QA E2E Test Buyer` appeared in the Inquiries table.
- Deleted the test inquiry via the `/admin` UI delete action and confirmed it disappeared on reload.

### 5.5 Data & Upload Cleanup Verification
- `data/cms.json`: `10` products, `7` categories, `12` FAQs, `70` mediaLibrary assets (`0` `qa-e2e` / `QA-E2E` leftovers).
- `data/inquiries.json`: `{"inquiries": []}` (`0` test inquiries).
- `public/uploads/`: contains only `.gitkeep` (`54` bytes, `0` uploaded test files remaining).

---

## 6. SEO Routes & Public URL Coverage

- **`GET /robots.txt`**: `200 OK`
  - `User-Agent: *`
  - `Allow: /`, `Allow: /sitemap.xml`
  - `Disallow: /admin`, `/admin/`, `/api/`, `/cart`, `/checkout`, `/*?*sort=`, `/*?*q=`
  - `Sitemap: https://threadandstitch.lk/sitemap.xml`
- **`GET /sitemap.xml`**: `200 OK`, valid XML, **`26` URLs**:
  - `9` static pages (`/`, `/shop`, `/custom-orders`, `/get-a-quote`, `/gallery`, `/size-guide`, `/about`, `/contact`, `/faq`)
  - `7` category pages (`/shop/t-shirts`, `/shop/polo-shirts`, `/shop/hoodies-sweatshirts`, `/shop/caps`, `/shop/corporate-uniforms`, `/shop/sportswear`, `/shop/gift-items`)
  - `10` product detail pages (`/products/*`)
- **All `28` Unique Public Routes Checked** (`26` sitemap URLs + `/cart` + `/checkout`): `28 / 28` returned **`200 OK`**.

---

## 7. Recommendations Before Production Launch

1. **[P1 — Resolved & Verified]** Runtime media serving for local uploads is fixed via `GET /api/uploads/[filename]` (`src/app/api/uploads/[filename]/route.ts`) and verified under `next build` + `next start` (`200 OK`, `0` console `404` errors, clean delete -> `404`).
2. **[Security — Required in Prod]** Set strong `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` environment variables in production (server logs currently warn when fallback dev credentials are active).
3. **[Optional Cleanup]** Replace the remaining `—` characters in `src/components/checkout/CheckoutClient.tsx` (bank-branch separator and WhatsApp message string), `src/components/cart/CartDrawer.tsx`, and `src/components/admin/AdminOverviewClient.tsx` with `-` if strict repo-wide em-dash removal is desired.
4. **[Optional Tooling Cleanup]** Resolve the missing `array.prototype.findlastindex/index.js` dependency in `eslint-config-next` if strict ESLint runs are required in CI (`next build` currently logs the plugin load warning and exits `0`).
