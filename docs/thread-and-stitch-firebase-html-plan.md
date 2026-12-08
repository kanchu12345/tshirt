# Thread & Stitch — Static HTML + Firebase (+ Optional PHP) Architecture & Migration Plan

- **Project:** Thread & Stitch (`H:\web developments\tshrits`)
- **Prepared By:** Project Manager
- **Date:** 2026-12-08
- **Target Hosting:** GitHub Pages (Primary — zero build step) + Firebase (Auth, Cloud Firestore, optional Storage) | Optional cPanel/XAMPP PHP Fallback
- **Preserve Baseline Commit:** `e78112b` on `main` -> archived on branch `nextjs-archive`
- **Design Attribution & Contact:** `Infinite Web Design` (`https://infiniteweb.dev/`) | `074 113 4881` (`94741134881`) | Galwila Road, Homagama, Sri Lanka

---

## 1. Executive Decision & Scope

The client cannot host on Render, Railway, or a Node.js VPS and requested a **GitHub Pages** deployment powered by **Firebase** for live `/admin` CMS editing, inquiries, and media, built with **clean HTML/CSS/JS** (plus optional **PHP** endpoints for shared/cPanel hosting if ever needed).

### Core Principles
1. **Zero Build Step:** Pure semantic HTML5 + CSS (Business Bay design tokens from `docs/thread-and-stitch-ui-ux.md`) + modular ES2022 JavaScript (`<script type="module">`) using official Firebase Modular SDK CDN imports. No Node.js, Webpack, or Vite required to run or deploy.
2. **Path-Agnostic Relative Routing (`./` and `../`):** Works identically on a custom root domain (`https://threadandstitch.lk/`), a GitHub Pages subpath (`https://<user>.github.io/<repo>/`), or a cPanel subfolder.
3. **100% CMS-Driven (`data/cms.json` + Firestore):** Every storefront section, navigation item, product, category, testimonial, FAQ, page banner, and image renders dynamically from Firestore when configured, with automatic fallback to `./data/cms.json`.
4. **Free-Tier (Firebase Spark) Compatible:** Image uploads work without Firebase Billing/Storage by compressing uploads client-side into WebP/JPEG Data-URLs stored in Firestore's `mediaLibrary` collection (plus external URL registration and Firebase Storage when enabled).
5. **No Application Code Edits Here:** This document is the blueprint for Backend, Frontend, SEO, QA, and DevOps execution.

---

## 2. Git Branching & Repository Strategy

Keep the existing Next.js 15 app intact in Git history before replacing `main` with the static site:

1. **Create Archive Branch at `e78112b`:**
   ```bash
   git checkout main
   git branch nextjs-archive e78112b
   git push -u origin nextjs-archive
   ```
2. **Reset `main` Root to Static HTML + Firebase Site:**
   - Remove Next.js build/runtime files from `main` (`src/`, `next.config.ts`, `tailwind.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `.eslintrc.json`, `package.json`, `package-lock.json`).
   - Move `public/images/*` -> `assets/images/` (or keep `images/` at root; plan standardizes on `assets/images/` while `resolveAssetUrl()` automatically maps legacy `/images/...` paths in `data/cms.json` -> `./assets/images/...`).
   - Keep `data/cms.json` (88 KB seeded Thread & Stitch snapshot) and `docs/` on `main`.
   - Add `.nojekyll` at repo root so GitHub Pages serves dotfiles/underscore paths cleanly without Jekyll interference.
3. **Zero-Config GitHub Pages Deployment:**
   - GitHub Repo **Settings -> Pages -> Deploy from a branch -> `main` / `(root)`**.
   - Every push to `main` publishes live within ~30 seconds.

---

## 3. Complete Target File Map (Static `main` Branch)

```text
H:\web developments\tshrits\
├── .nojekyll                        # Disable Jekyll processing on GitHub Pages
├── .gitignore                       # Ignore .DS_Store, Thumbs.db, php/uploads/*, *.log, secrets
├── robots.txt                       # Static crawl rules (disallow /admin/, /php/, cart/checkout)
├── sitemap.xml                      # Static XML sitemap (all public .html routes + categories + products)
├── CNAME                            # Optional custom domain (e.g., threadandstitch.lk) when ready
│
├── index.html                       # Home page (Hero, Welcome, Categories, Featured, Pillars, CTA, Clients, Reviews)
├── shop.html                        # Catalog & Category filter (?category=<slug>&style=<substyle>&q=<search>&sort=)
├── product.html                     # Product Detail (?slug=<slug>) + JSON-LD Product schema
├── custom-orders.html               # Custom Printing Methods, Bulk Tiers & Quote Form
├── get-a-quote.html                 # Dedicated Bulk Quote Estimator & Submission Form
├── about.html                       # About Homagama Workshop, Capabilities & Process
├── contact.html                     # Contact Form, Workshop Map & Top FAQs
├── faq.html                         # Filterable FAQ Accordion + FAQPage JSON-LD
├── gallery.html                     # Portfolio Gallery (?tag=...) + Lightbox
├── size-guide.html                  # Interactive CM/IN Size Tables & Flat-Lay Guide
├── cart.html                        # LocalStorage Shopping Cart + WhatsApp Order Summary
├── checkout.html                    # Checkout (COD / Bank Transfer / Workshop Pickup) -> Inquiries/Orders
│
├── admin/
│   ├── login.html                   # Firebase Auth (Email/Password) login screen (noindex)
│   └── index.html                   # Unified Admin Studio with 8 sidebar tabs (noindex)
│
├── assets/
│   ├── css/
│   │   ├── tokens.css               # Business Bay CSS custom properties (--bb-navy-deep, --bb-cobalt, etc.)
│   │   ├── main.css                 # Storefront layout, grid, header, footer, cards, modals, responsive rules
│   │   └── admin.css                # Admin shell, sidebar, tables, media grid, form controls
│   ├── js/
│   │   ├── firebase-config.js       # Firebase config placeholder, isFirebaseConfigured(), SDK init, app mode
│   │   ├── cms-client.js            # Unified data client: Firestore -> PHP fallback -> ./data/cms.json fallback
│   │   ├── path-utils.js            # Relative path resolver (./ vs ../), legacy route & /images/ mapper
│   │   ├── format.js                # formatLkr(), SL_MOBILE_REGEX, buildWhatsAppUrl(), estimateQuotePricing()
│   │   ├── store.js                 # LocalStorage cart (thread_and_stitch_cart_v1), drawer/modal/toast state
│   │   ├── seo.js                   # Dynamic <title>, meta, canonical, OG/Twitter & JSON-LD injector
│   │   ├── shell.js                 # Renders AnnouncementBar, Header, Footer, MobileDrawer, CartDrawer, FABs
│   │   ├── pages/
│   │   │   ├── home.js              # Hero carousel, mobile promos, categories, featured products, pillars, reviews
│   │   │   ├── shop.js              # Category filtering, subcategory pills, search, sort, Quick View
│   │   │   ├── product.js           # Color swatch switcher, size selector, stock check, gallery, Add to Cart
│   │   │   ├── custom-orders.js     # Print method cards, live LKR estimator, quote submission
│   │   │   ├── get-a-quote.js       # Dedicated quote form + estimator
│   │   │   ├── about.js             # About sections, capabilities, process steps
│   │   │   ├── contact.js           # Contact inquiry form + FAQ preview + workshop details
│   │   │   ├── faq.js               # Category filter tabs + accordion
│   │   │   ├── gallery.js           # Filterable portfolio grid + modal preview
│   │   │   ├── size-guide.js        # CM/IN unit toggle + tables
│   │   │   ├── cart.js              # Full cart table + quantity controls + shipping threshold bar
│   │   │   └── checkout.js          # District fee calc (Colombo/Outstation), WhatsApp + Firestore submit
│   │   └── admin/
│   │       ├── admin-auth.js        # Firebase Auth guard, signIn, signOut, allowlist verification
│   │       ├── admin-shell.js       # Sidebar router (#overview..#media), mobile drawer, toast, "Seed Firestore"
│   │       ├── admin-overview.js    # Inquiries & Orders inbox, status filter, notes, WhatsApp reply link
│   │       ├── admin-settings.js    # Site settings, shipping LKR, bank details, SEO defaults
│   │       ├── admin-navigation.js  # Utility links, main categories/subcategories, footer columns
│   │       ├── admin-home.js        # Hero slides, mobile promo cards, welcome, pillars, banners
│   │       ├── admin-catalog.js     # Categories CRUD + Products CRUD (colors, sizes, stock, printMethods)
│   │       ├── admin-pages.js       # About, Contact, Custom Orders, Get a Quote, FAQ, Gallery, Size Guide
│   │       ├── admin-content.js     # Client logos, Testimonials, FAQs CRUD
│   │       └── admin-media.js       # Media upload (Storage or compressed WebP/JPEG Data-URL), URL add, usedIn, delete
│   └── images/                      # Migrated from public/images/ (banners, brand, categories, clients, gallery, hero, products, sections, testimonials)
│
├── data/
│   └── cms.json                     # Canonical seeded CMS snapshot (fallback + 1-click Firestore seed source)
│
├── firebase/
│   ├── firestore.rules              # Production Firestore security rules
│   ├── storage.rules                # Production Firebase Storage rules (for Blaze/Storage-enabled projects)
│   └── SETUP.md                     # Step-by-step Firebase Console setup guide for the client
│
├── php/                             # OPTIONAL shared/cPanel/XAMPP backend (ignored on GitHub Pages)
│   ├── config.php                   # Admin credentials, CORS/JSON helpers, upload limits, storage paths
│   ├── cms.php                      # GET/POST/PUT CMS snapshot against data/cms.json
│   ├── inquiries.php                # GET/POST/PATCH/DELETE inquiries against data/inquiries.json
│   ├── upload.php                   # Multipart image upload to assets/uploads/ + mediaLibrary registration
│   └── .htaccess                    # Protect data/*.json from direct HTTP reads on Apache/cPanel
│
└── docs/                            # Existing project docs + this architecture plan
```

---

## 4. HTML Pages & Relative Path Routing Map

Every Next.js route in `src/app/` maps 1:1 to a static HTML file:

| Legacy Next.js Route (`src/app/`) | Static HTML Target | URL Parameters / Hash | Notes |
| :--- | :--- | :--- | :--- |
| `/` (`page.tsx`) | `index.html` | — | Home storefront |
| `/shop` & `/shop/[category]` | `shop.html` | `?category=<slug>&style=<substyle>&q=<term>&sort=<key>` | Single reusable catalog page |
| `/products/[slug]` | `product.html` | `?slug=<product-slug>` | Reads `slug` from `URLSearchParams` |
| `/custom-orders` | `custom-orders.html` | `?product=<slug>` (optional) | Print methods + quote builder |
| `/get-a-quote` | `get-a-quote.html` | `?product=<slug>` (optional) | Dedicated quote form |
| `/about` | `about.html` | — | Homagama studio & process |
| `/contact` | `contact.html` | — | Contact form + map + FAQs |
| `/faq` | `faq.html` | `?category=<name>` | Filterable FAQ accordion |
| `/gallery` | `gallery.html` | `?tag=<filter>` | Portfolio showcase |
| `/size-guide` | `size-guide.html` | `?fit=<regular\|oversized\|polo>` | CM/IN toggle |
| `/cart` | `cart.html` | — | LocalStorage cart |
| `/checkout` | `checkout.html` | — | `noindex, nofollow` |
| `/admin/login` | `admin/login.html` | `?next=<tab>` | `noindex, nofollow` |
| `/admin/(dashboard)/*` (8 pages) | `admin/index.html` | `#overview`, `#settings`, `#navigation`, `#home`, `#catalog`, `#pages`, `#content`, `#media` | Single Admin Studio shell rendering the 8 existing admin panels |

### Relative Path Resolution (`assets/js/path-utils.js`)
Because `data/cms.json` stores root-relative Next.js paths (e.g. `"/shop/t-shirts"`, `"/products/classic-180gsm-crew"`, `"/images/products/..."`), GitHub Pages project URLs (`https://<user>.github.io/<repo>/`) would break if `/` is treated as domain root. `path-utils.js` solves this cleanly:
- Computes `BASE_PREFIX` per page: `"./"` for root `*.html` pages, `"../"` for `admin/*.html` pages (using a `<meta name="app-root" content="./">` or `../` tag in each HTML `<head>`).
- **`resolveRouteHref(href)`** converts:
  - `"/"` -> `${BASE}index.html`
  - `"/shop"` -> `${BASE}shop.html`
  - `"/shop/<slug>?style=x"` -> `${BASE}shop.html?category=<slug>&style=x`
  - `"/products/<slug>"` -> `${BASE}product.html?slug=<slug>`
  - `"/<page>"` (e.g. `/about`, `/custom-orders`, `/get-a-quote`, `/contact`, `/faq`, `/gallery`, `/size-guide`, `/cart`, `/checkout`) -> `${BASE}<page>.html`
  - `"/admin"` -> `${BASE}admin/index.html`
  - External `https://...`, `mailto:`, `tel:` -> unchanged.
- **`resolveAssetUrl(url)`** converts:
  - `"/images/..."` -> `${BASE}assets/images/...`
  - `data:image/...` or `https://...` -> unchanged.

---

## 5. Firebase Architecture (Backend Dev Specification)

### 5.1 `assets/js/firebase-config.js`
- Uses official Firebase v10/v11 modular ES imports from `https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js` (plus `firebase-auth.js`, `firebase-firestore.js`, `firebase-storage.js` loaded lazily where needed).
- Exports:
  ```js
  export const BACKEND_MODE = "auto"; // "auto" (Firebase if configured, else PHP if enabled, else static JSON) | "firebase" | "php" | "static"

  export const FIREBASE_CONFIG = {
    apiKey: "REPLACE_WITH_FIREBASE_API_KEY",
    authDomain: "REPLACE_WITH_PROJECT_ID.firebaseapp.com",
    projectId: "REPLACE_WITH_PROJECT_ID",
    storageBucket: "REPLACE_WITH_PROJECT_ID.firebasestorage.app",
    messagingSenderId: "REPLACE_WITH_SENDER_ID",
    appId: "REPLACE_WITH_APP_ID"
  };

  export const FIREBASE_OPTIONS = {
    enableStorageUpload: false, // Set true only if Firebase Storage bucket is enabled (Blaze/upgraded)
    adminEmails: ["admin@threadandstitch.lk"] // Client-side UX hint; enforced server-side in firestore.rules
  };

  export function isFirebaseConfigured() {
    return Boolean(
      FIREBASE_CONFIG.apiKey &&
      !FIREBASE_CONFIG.apiKey.startsWith("REPLACE_WITH_") &&
      FIREBASE_CONFIG.projectId &&
      !FIREBASE_CONFIG.projectId.startsWith("REPLACE_WITH_")
    );
  }
  ```

### 5.2 Cloud Firestore Data Model
`data/cms.json` is ~88 KB today. Storing `mediaLibrary` Data-URLs inside one single `cms/snapshot` document could eventually approach Firestore's **1 MiB per-document limit**. Therefore, split CMS content cleanly into **two logical layers**:

1. **Collection `cms` (Public Read, Admin Write):**
   - `cms/site` -> `{ schemaVersion, siteSettings, navigation, updatedAt }`
   - `cms/home` -> `{ heroSlides, mobilePromoCards, homeSections, updatedAt }`
   - `cms/catalog` -> `{ categories, products, updatedAt }`
   - `cms/content` -> `{ clientLogos, testimonials, faqs, updatedAt }`
   - `cms/pages` -> `{ pages, updatedAt }`
   - *(Optional read optimization)* `cms/meta` -> `{ seededAt, seededBy, schemaVersion, updatedAt }`
   - **Why per-section documents?**
     - Editing a hero slide or product only writes one ~5–25 KB document instead of rewriting the entire snapshot.
     - Zero risk of hitting the 1 MiB document limit even with 100+ products.
     - Storefront loads the 5 small `cms/*` documents in parallel via `Promise.all()`, with `localStorage` SWR-style short cache (optional 60s) + instant fallback to `./data/cms.json` if any doc is missing or offline.

2. **Collection `media` (Public Read, Admin Write):**
   - Document ID: `asset.id` (e.g. `media-1733...`)
   - Fields matching `CmsMediaAsset`: `{ id, url, filename, sourceType, mimeType, sizeBytes, width, height, alt, createdAt }`
   - Keeping uploaded WebP/JPEG Data-URLs in individual `media/{id}` documents ensures each image stays under ~250 KB and never bloats `cms/*` documents.

3. **Collection `inquiries` (Public Create, Admin Read/Update/Delete):**
   - Document ID: auto-ID or `inq-<timestamp>-<rand>`
   - Fields matching `InquiryRecord` (`src/lib/cms-types.ts`):
     - Common: `id`, `referenceNumber` (`TS-YYYYMMDD-XXXX`), `type` (`"quote" | "contact" | "order"`), `status` (`"NEW" | "REVIEWING" | "QUOTED" | "IN_PRODUCTION" | "RESPONDED" | "COMPLETED" | "CANCELLED"`), `name`, `phone` (validated against `SL_MOBILE_REGEX`), `email`, `company`, `message`, `adminNotes`, `whatsappSummaryUrl`, `createdAt`, `updatedAt`.
     - Quote fields: `category`, `garmentStyle`, `printMethod`, `placements[]`, `quantity`, `quantityRange`, `productSlug`, `targetDate`, `deliveryCity`, `needsDesignHelp`, `artworkUrl`, `sizeBreakdown`, `estimate` (`estimateQuotePricing()` ported directly from `src/lib/inquiries.ts` into `assets/js/format.js`).
     - Contact fields: `topic`, `orderId`.
     - Checkout Order fields (`type: "order"`): `items[]`, `subtotalLkr`, `deliveryFeeLkr`, `grandTotalLkr`, `district`, `city`, `address`, `paymentMethod` (`"cod" | "bank_transfer" | "pickup"`).

### 5.3 Authentication & `firestore.rules`
- **Authentication:** Firebase Authentication **Email/Password** provider (`signInWithEmailAndPassword` in `admin/login.html`).
- **Firestore Security Rules (`firebase/firestore.rules`):**
  ```javascript
  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {
      function isAdmin() {
        return request.auth != null
          && request.auth.token.email_verified != false
          && request.auth.token.email in [
            "admin@threadandstitch.lk"
            // Add authorized client admin emails here
          ];
      }

      // Public storefront CMS content & media library
      match /cms/{docId} {
        allow read: if true;
        allow write: if isAdmin();
      }

      match /media/{assetId} {
        allow read: if true;
        allow write: if isAdmin();
      }

      // Storefront quotes, contact forms, and checkout orders
      match /inquiries/{inquiryId} {
        allow create: if request.resource.data.keys().hasAll(["type", "status", "name", "phone", "createdAt"])
          && request.resource.data.type in ["quote", "contact", "order"]
          && request.resource.data.status == "NEW"
          && request.resource.data.name is string
          && request.resource.data.name.size() >= 2
          && request.resource.data.name.size() <= 120
          && request.resource.data.phone is string
          && request.resource.data.phone.size() >= 9
          && request.resource.data.phone.size() <= 20;

        allow read, update, delete: if isAdmin();
      }
    }
  }
  ```
- **Storage Rules (`firebase/storage.rules`)** (used only when `FIREBASE_OPTIONS.enableStorageUpload === true`):
  - `allow read: if true;`
  - `allow write: if isAdmin() && request.resource.size < 5 * 1024 * 1024 && request.resource.contentType.matches('image/.*');`

### 5.4 Dual-Mode Media Handling (Spark Free-Tier Safe!)
In `admin/index.html` (`#media` tab and `MediaPickerModal`):
1. **Mode A — Firebase Storage (`enableStorageUpload === true`):**
   - Uploads raw file (`.png`, `.jpg`, `.jpeg`, `.webp`, `.svg`, `.gif`, `.ico`, max `5 MB`) to `gs://<bucket>/uploads/<timestamp>-<sanitized-name>`, retrieves `getDownloadURL()`, and registers `{ sourceType: "upload", url, ... }` in `media/{id}`.
2. **Mode B — Spark Free-Tier Automatic Fallback (`enableStorageUpload === false` or Storage upload fails with billing/permission error):**
   - Uses an HTML5 `<canvas>` pipeline in `admin-media.js` to resize large images (max longest edge `1200px`) and encode as WebP (`quality: 0.82`, falling back to JPEG if browser lacks WebP encode) until payload is `<= 250 KB` (well under Firestore's 1 MiB doc cap).
   - Saves the compressed `data:image/webp;base64,...` string directly in `media/{id}` with `sourceType: "data_url"`.
   - Zero extra cost, works immediately on Firebase Spark free tier.
3. **Mode C — External URL Registration:**
   - Validates `https://` / `http://` / `./assets/images/...` URLs and saves to `media/{id}` with `sourceType: "external_url"`.
4. **Safe Delete & `usedIn` Reference Check:**
   - Scans in-memory `cms` snapshot (`siteSettings`, `heroSlides`, `mobilePromoCards`, `homeSections`, `categories`, `products` + `galleryImages`, `clientLogos`, `testimonials`, `pages`) to compute `usedIn[]`, shows confirmation modal, unlinks matching URLs across affected `cms/*` docs, deletes `media/{id}`, and deletes Storage object if `sourceType === "upload"`.

### 5.5 Fallback to `data/cms.json` + One-Click "Seed Firestore"
- **Automatic Read Fallback (`cms-client.js`):**
  1. If `BACKEND_MODE === "static"` or `!isFirebaseConfigured()`, immediately `fetch(resolvePath("./data/cms.json"))`.
  2. If Firebase is configured, reads `cms/{site,home,catalog,content,pages}` + `media` collection. If `cms/site` does not exist yet (fresh Firebase project) or network fails, seamlessly falls back to `./data/cms.json` and logs a non-blocking console notice so the storefront never shows a blank page.
- **One-Click "Seed Firestore from data/cms.json" Button in `/admin`:**
  - Located in `admin/index.html` top banner / Overview tab (`#overview`) whenever Firebase is connected and either `cms/site` is missing or admin clicks **"Re-seed from data/cms.json"**.
  - Fetches `./data/cms.json`, writes `cms/site`, `cms/home`, `cms/catalog`, `cms/content`, `cms/pages`, and batch-imports all 70 `mediaLibrary` entries into `media/{id}` using Firestore `writeBatch()` (chunked by 400 ops), normalizing `/images/...` or keeping canonical paths. Shows progress + confirmation toast.

---

## 6. Optional PHP Fallback Scope (`php/` Folder)

> **Important Deployment Note:** GitHub Pages serves static files only and **cannot execute PHP**. The `php/` directory is strictly an **optional drop-in adapter** for clients who later deploy the same HTML/CSS/JS folder to shared cPanel, Apache, or local XAMPP hosting without Firebase.

- **`php/config.php`:** Holds PHP admin username/password hash (`password_verify`), session cookie (`ts_php_admin`), JSON file paths (`../data/cms.json`, `../data/inquiries.json`), and upload path (`../assets/uploads/`).
- **`php/cms.php`:**
  - `GET`: Reads `../data/cms.json` and returns JSON (no auth).
  - `POST` / `PUT` (`section` param or full snapshot): Requires authenticated PHP session, validates JSON, performs atomic `flock()` + temp-file rename write to `../data/cms.json`.
- **`php/inquiries.php`:**
  - `POST`: Public quote/contact/order submission; validates Sri Lankan `07X` mobile, computes LKR quote estimate (`estimateQuotePricing` parity), appends to `../data/inquiries.json`.
  - `GET` / `PATCH` / `DELETE`: Requires authenticated PHP session.
- **`php/upload.php`:**
  - `POST` (auth required): Validates MIME/extension (`.png`, `.jpg`, `.jpeg`, `.webp`, `.svg`, `.gif`, `.ico`, max 5 MB), saves to `../assets/uploads/`, returns `./assets/uploads/<filename>` and updates `mediaLibrary` in `data/cms.json`.
  - `DELETE` (auth required): Unlinks references and deletes file.
- **`php/.htaccess` & `data/.htaccess`:** Denies direct public HTTP access to `data/inquiries.json` (contains customer phone/address PII) and `php/config.php`.
- **Switch Mechanism:** In `assets/js/firebase-config.js`, setting `BACKEND_MODE = "php"` routes `cms-client.js` and `admin-auth.js` to `./php/cms.php`, `./php/inquiries.php`, and `./php/upload.php` instead of Firestore.

---

## 7. Team Handoff Breakdown & Execution Checklist

Execute in order: **Backend Dev -> Frontend Dev -> SEO Specialist -> QA Tester -> DevOps Engineer**.

### 7.1 Backend Dev
- [ ] Create `assets/js/firebase-config.js` with `FIREBASE_CONFIG` placeholders, `FIREBASE_OPTIONS`, `BACKEND_MODE`, and `isFirebaseConfigured()`.
- [ ] Create `assets/js/path-utils.js` handling `./` vs `../`, legacy `/images/...` -> `./assets/images/...`, and route translation (`/shop/t-shirts` -> `shop.html?category=t-shirts`, `/products/x` -> `product.html?slug=x`).
- [ ] Create `assets/js/format.js` porting `formatLkr()`, `SL_MOBILE_REGEX`, `isValidSriLankaMobile()`, `buildWhatsAppUrl()`, and `estimateQuotePricing()` from `src/lib/format.ts` and `src/lib/inquiries.ts`.
- [ ] Create `assets/js/cms-client.js` supporting Firestore (`cms/{site,home,catalog,content,pages}` + `media` + `inquiries`), `./data/cms.json` automatic fallback, one-click `seedFirestoreFromJson()`, and optional `php/` mode.
- [ ] Create `assets/js/admin/admin-auth.js` (Firebase Auth Email/Password login, session observer, sign out).
- [ ] Create `firebase/firestore.rules`, `firebase/storage.rules`, and `firebase/SETUP.md` (clear instructions for creating Firebase project, enabling Email/Password Auth, creating Firestore DB, pasting rules, and pasting config into `firebase-config.js`).
- [ ] Create optional `php/config.php`, `php/cms.php`, `php/inquiries.php`, `php/upload.php`, and `data/.htaccess` for cPanel/XAMPP portability.

### 7.2 Frontend Dev
- [ ] Port `src/app/globals.css` Business Bay palette (`#06142B`, `#002048`, `#004A99`, `#56B4F9`, `#F4F7FA`, `#25D366`), typography (`Plus Jakarta Sans`, `Inter`, `JetBrains Mono` via Google Fonts), and button/card classes into `assets/css/tokens.css`, `assets/css/main.css`, and `assets/css/admin.css`.
- [ ] Move/copy `public/images/**` -> `assets/images/**` (zero missing brand, hero, category, product, client, gallery, or testimonial images).
- [ ] Build `assets/js/store.js` (LocalStorage cart `thread_and_stitch_cart_v1`, drawers, modals, toast) and `assets/js/shell.js` (Announcement Bar, Sticky Header + Mega Menu, Mobile Nav Drawer, Footer with `Design by Infinite Web Design` link, WhatsApp FAB, Cart Drawer, Quick View Modal, Size Guide Modal).
- [ ] Build all 12 storefront HTML pages (`index.html`, `shop.html`, `product.html`, `custom-orders.html`, `get-a-quote.html`, `about.html`, `contact.html`, `faq.html`, `gallery.html`, `size-guide.html`, `cart.html`, `checkout.html`) + their page JS controllers (`assets/js/pages/*.js`).
- [ ] Build `admin/login.html` and `admin/index.html` + all 8 Admin Studio modules (`admin-shell.js`, `admin-overview.js`, `admin-settings.js`, `admin-navigation.js`, `admin-home.js`, `admin-catalog.js`, `admin-pages.js`, `admin-content.js`, `admin-media.js`) including:
  - One-click **"Seed Firestore from data/cms.json"** button.
  - Spark-safe Canvas WebP/JPEG compression fallback inside `admin-media.js` + `MediaPickerModal`.
  - Clear status pill showing active mode (`Firebase Live` vs `Static Fallback (data/cms.json)` vs `PHP Mode`).
- [ ] Guarantee 100% WCAG AA contrast, 44px+ touch targets, mobile responsiveness (360px+), and zero hardcoded storefront copy/images.

### 7.3 SEO Specialist
- [ ] Create `assets/js/seo.js` to dynamically update `<title>`, `<meta name="description">`, `<link rel="canonical">`, OpenGraph (`og:title`, `og:description`, `og:image`, `og:url`), Twitter Card tags, and JSON-LD `@graph` (`ClothingStore` / `LocalBusiness` / `Organization` + `WebSite` on all public pages; `BreadcrumbList` on `shop.html` & `product.html`; `Product` on `product.html`; `FAQPage` on `faq.html` & `contact.html`).
- [ ] Author baseline `<head>` meta tags on every public HTML page (`<meta name="author" content="Infinite Web Design">`, `<link rel="author" href="https://infiniteweb.dev/">`, theme-color `#06142B`).
- [ ] Add `<meta name="robots" content="noindex, nofollow">` on `admin/login.html`, `admin/index.html`, and `checkout.html`.
- [ ] Create static `robots.txt` (disallow `/admin/`, `/php/`, `/data/`, `/cart.html`, `/checkout.html`; point to `sitemap.xml`) and `sitemap.xml` covering all public `.html` pages and seeded categories/products.
- [ ] Enforce zero `\u2014` em-dashes in SEO titles/descriptions/JSON-LD and zero stale `Ceylon Tee` / `ceylonteeco` strings.

### 7.4 QA Tester
- [ ] Test storefront in **Static Fallback Mode** (placeholder `firebase-config.js`) via local HTTP server (and simulated subpath `/tshrits/`): verify all 12 pages render from `./data/cms.json` with 0 console errors and 0 broken images.
- [ ] Test storefront + `/admin` in **Firebase Live Mode** (or Firebase Emulator / staging project):
  - Admin login/logout & unauthenticated redirect to `admin/login.html`.
  - One-click **"Seed Firestore from data/cms.json"** populates all `cms/*` and `media/*` docs.
  - Edit site settings, hero slide, product, FAQ, and upload a test image using Spark Data-URL compression; reload storefront and verify live reflection.
  - Delete media item -> verify `usedIn` warning and clean unlinking.
  - Submit Quote (`custom-orders.html` / `get-a-quote.html`), Contact (`contact.html`), and Order (`checkout.html`) -> verify `SL_MOBILE_REGEX` validation, LKR estimate, WhatsApp link, and appearance in `admin/index.html#overview`.
- [ ] Verify mobile responsiveness (`360px`, `390px`, `768px`, `1280px`), Cart LocalStorage persistence, and `robots.txt` / `noindex` rules.
- [ ] Smoke-test optional `php/` endpoints on local PHP (`php -S` or XAMPP) if included in scope.

### 7.5 DevOps Engineer
- [ ] Preserve `e78112b` on `nextjs-archive` branch and push `origin nextjs-archive` before modifying `main`.
- [ ] Update `.gitignore` for the static HTML + Firebase + optional PHP layout (ignoring `php/uploads/*`, `data/inquiries.json` runtime captures, OS/editor artifacts, and any local Firebase `.runtimeconfig` / `.env` files).
- [ ] Add `.nojekyll` at repository root and verify zero absolute `/assets/` or `/images/` links break under `https://<user>.github.io/<repo>/`.
- [ ] Document GitHub Pages activation (`main` / `(root)`), custom domain `CNAME` DNS setup, and Firebase Console authorized domain (`<user>.github.io` + custom domain) in `docs/thread-and-stitch-devops.md` and `firebase/SETUP.md`.
