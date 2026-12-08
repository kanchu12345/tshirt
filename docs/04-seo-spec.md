# SEO Architecture & Strategy Specification — Ceylon Tee Co.

- **Project:** Ceylon Tee Co. (Working Placeholder Brand — `H:\web developments\tshrits`)
- **Phase:** Phase 2 — SEO Architecture & Strategy
- **Prepared By:** SEO Specialist
- **Date:** 2026-12-07
- **Upstream Inputs:** `docs/PROJECT_PLAN.md`, `docs/01-research.md`, `docs/00-devops-plan.md`
- **Downstream Consumers:** Frontend Dev (`src/`), Backend Dev (`docs/05-backend-api.md`), Copywriter (`docs/03-copy-content.json`), QA Tester (`docs/06-qa-report.md`), DevOps Engineer

---

## 1. Brand & Technical Baseline Defaults

All templates in this specification reference configurable environment/site constants (matching `docs/00-devops-plan.md`) so the placeholder brand can be swapped cleanly before production launch:

| Variable / Token | Placeholder / Default Value | Notes |
| --- | --- | --- |
| `BRAND_NAME` | `Ceylon Tee Co.` | Configurable via `NEXT_PUBLIC_BRAND_NAME` / site config |
| `SITE_URL` | `https://ceylonteeco.lk` | Placeholder canonical base URL (`NEXT_PUBLIC_SITE_URL` / `VITE_SITE_URL`); must have **no trailing slash** |
| `CURRENCY` | `LKR` (`Rs.`) | All prices and structured data `Offer` schemas use ISO 4217 `LKR` |
| `WHATSAPP_DISPLAY` | `074 113 4881` (`0741134881`) | Placeholder pending user confirmation |
| `TELEPHONE_E164` | `+94741134881` | E.164 format for `tel:` links and JSON-LD `telephone` |
| `LOCALE` | `en_LK` (`lang="en"` or `lang="en-LK"`) | Primary storefront language is English tailored to Sri Lankan buyers |
| `DESIGN_CREDIT_URL` | `https://infiniteweb.dev/` | Required footer credit for **Infinite Design** |

---

## 2. Sri Lanka Keyword Strategy & Page Mapping

Based on the three Sri Lankan market demand segments identified in `docs/01-research.md` (Heavyweight/Streetwear, Everyday Basics & Multi-Packs, and Custom/Bulk Printing), keywords are mapped 1-to-1 to dedicated landing pages to prevent keyword cannibalization.

> **Note:** Keyword priority and intent tiers below are derived qualitatively from Sri Lankan competitor positioning in `docs/01-research.md` rather than third-party keyword volume tools.

### 2.1 Master Keyword-to-Page Map

| Target Page / Route | Search Intent | Priority | Primary Target Keyword | Secondary & Long-Tail Sri Lanka Keywords |
| --- | --- | --- | --- | --- |
| **Home** (`/`) | Branded / Commercial | **P0** | `t-shirts sri lanka` | `buy t-shirts online sri lanka`, `custom t-shirt printing sri lanka`, `cotton t-shirts colombo`, `islandwide delivery t-shirts sri lanka`, `cash on delivery t-shirts sri lanka` |
| **Shop All / Catalog** (`/shop`) | Commercial | **P0** | `mens and unisex t-shirts sri lanka` | `combed cotton t-shirts sri lanka`, `casual t-shirts LKR`, `t-shirts online colombo`, `XS to XXL t-shirts sri lanka` |
| **Oversized Collection** (`/shop/oversized`) | Commercial | **P0** | `oversized t-shirts sri lanka` | `heavyweight oversized tee sri lanka`, `220 gsm oversized t-shirt`, `boxy fit t-shirt colombo`, `streetwear t-shirts sri lanka` |
| **Graphic Tees Collection** (`/shop/graphic`) | Commercial | **P1** | `graphic t-shirts sri lanka` | `printed graphic tees colombo`, `streetwear graphic t-shirts sri lanka`, `dtf printed graphic tees` |
| **Essentials & Multi-Packs** (`/shop/essentials`) | Commercial | **P1** | `plain cotton t-shirts sri lanka` | `crew neck basic t-shirts colombo`, `180 gsm plain tees sri lanka`, `t-shirt packs sri lanka`, `everyday cotton tees` |
| **Product Detail Page** (`/products/[slug]`) | Transactional | **P0** | `[Product Name] sri lanka` | `[GSM] gsm [fit] t-shirt`, `[color] oversized tee LKR`, `buy [product name] online colombo` |
| **Custom & Bulk Orders** (`/custom-orders`) | Commercial / B2B Lead | **P0** | `custom t-shirt printing sri lanka` | `custom t-shirt printing colombo`, `bulk t-shirt printing sri lanka`, `dtf t-shirt printing sri lanka`, `screen printing t-shirts colombo`, `corporate polo embroidery sri lanka`, `university event t-shirts sri lanka` |
| **Size Guide** (`/size-guide`) | Informational / Pre-Purchase | **P1** | `t-shirt size guide sri lanka` | `oversized t-shirt measurements cm inches`, `unisex t-shirt size chart XS XXL`, `pit to pit chest size guide` |
| **About & Fabric Quality** (`/about`) | Informational / Brand Trust | **P2** | `combed cotton t-shirts sri lanka` | `180 gsm vs 220 gsm t-shirt`, `sri lanka t-shirt manufacturer quality`, `pre-shrunk cotton tees colombo` |
| **Contact & FAQ** (`/contact`) | Support / Local Trust | **P1** | `t-shirt delivery sri lanka cod` | `ceylon tee co contact whatsapp`, `t-shirt exchange policy sri lanka`, `custom print quote whatsapp colombo` |

### 2.2 Keyword Placement Rules (On-Page)

1. **Primary keyword** must appear naturally in:
   - `<title>` (preferably toward the front)
   - Single `<h1>` tag
   - Meta description
   - URL slug (except Home `/`)
   - First 100 words of visible page copy
2. **Sri Lanka localization signals** (`Sri Lanka`, `Colombo`, `Islandwide Delivery`, `LKR` / `Rs.`, `Cash on Delivery`) should appear in visible copy, headings, and FAQ answers rather than hidden keyword stuffing.
3. **Avoid cannibalization:** Do not target `custom t-shirt printing sri lanka` as the primary H1/title of `/shop`; keep retail queries on `/shop*` and B2B/bulk print queries on `/custom-orders`.

---

## 3. URL Structure, Heading Hierarchy & Internal Linking

### 3.1 Clean URL Slug Architecture

Use lowercase, hyphen-separated ASCII slugs with no file extensions (`.html`), no trailing slashes (pick one consistent convention—recommended: **no trailing slash** except root `/`), and **self-referencing canonical tags**.

| Page Type | Canonical URL Pattern | Indexation Directive | Notes |
| --- | --- | --- | --- |
| Home | `/` | `index, follow` | Primary brand & multi-segment hub |
| Shop All | `/shop` | `index, follow` | Default unfiltered catalog |
| Fit / Category Collections | `/shop/oversized`, `/shop/graphic`, `/shop/essentials` | `index, follow` | Dedicated indexable category pages (mapped from homepage category cards) |
| Filtered Catalog States | `/shop?fit=oversized&size=L&color=black` | `noindex, follow` (or canonical to `/shop` / collection) | Prevent duplicate/thin parameter URLs from flooding search index |
| Product Detail Page (PDP) | `/products/[slug]` (e.g., `/products/heavyweight-oversized-tee-obsidian`) | `index, follow` | Descriptive slug including fit/style; avoid numeric IDs like `/product?id=4` |
| Custom & Bulk Orders | `/custom-orders` | `index, follow` | Hosts print method matrix, LKR estimator, and quote form |
| Size Guide | `/size-guide` | `index, follow` | Dedicated linkable page (in addition to in-PDP modal) for organic sizing/trust queries |
| About & Fabric Quality | `/about` | `index, follow` | GSM specs, Sri Lankan craftsmanship, climate suitability |
| Contact & FAQ | `/contact` | `index, follow` | Local delivery, COD, returns FAQ, contact form & WhatsApp CTA |
| Cart Drawer / Cart Page | `/cart` (if routed) | `noindex, nofollow` | Transactional utility state |
| Checkout | `/checkout` | `noindex, nofollow` | Transactional checkout state |
| Order Confirmation | `/order-confirmation` | `noindex, nofollow` | Private/session-specific state |

**Canonical Rules for Faceted Filters:**
- If a user visits `/shop?fit=oversized` directly, either redirect `301` to `/shop/oversized` or set `<link rel="canonical" href="${SITE_URL}/shop/oversized" />`.
- For multi-filter combinations (`/shop?size=M&color=black&sort=price-asc`), always output `<link rel="canonical" href="${SITE_URL}/shop" />` (or the current collection's clean path) and `<meta name="robots" content="noindex, follow" />`.

### 3.2 Heading Hierarchy (`H1`–`H3`)

Every page must enforce **strictly one `<h1>`**, sequential nesting (never skip `H1 -> H3`), and **no headings inside navbar brand logos** (use `<span>` or `<a>` for the header logo).

| Page | `H1` (One per page) | `H2` Sections | `H3` Subsections |
| --- | --- | --- | --- |
| **Home** (`/`) | Heavyweight & Everyday Cotton T-Shirts Made for Sri Lanka | - Shop by Fit & Style<br>- Bestselling Tees<br>- Built for Sri Lankan Weather (180–240 GSM)<br>- Custom & Bulk T-Shirt Printing<br>- Islandwide Delivery & Easy COD<br>- Frequently Asked Questions | - Collection card titles (*Oversized Tees*, *Graphic Tees*, *Essentials*, *Custom & Bulk*)<br>- Product card titles<br>- Fabric/Print pillars (`180–240 GSM Combed Cotton`, `DTF & Screen Printing`, `7-Day Size Exchange`) |
| **Shop / Collection** (`/shop`, `/shop/[category]`) | e.g., `Oversized T-Shirts in Sri Lanka` | - Filter Results / Product Catalog<br>- Fit & Fabric Overview (brief bottom SEO block, 80–120 words) | - Filter group labels (`Fit`, `Size`, `Color`, `Price LKR`)<br>- Product card titles |
| **Product Detail** (`/products/[slug]`) | `[Product Title]` (e.g., `220 GSM Heavyweight Oversized Tee — Obsidian Black`) | - Fabric Weight, Fit & Care Specifications<br>- Delivery, COD & 7-Day Exchange<br>- You May Also Like | - Spec items (`Fabric`, `GSM`, `Fit Profile`, `Wash Care`)<br>- Related product card titles |
| **Custom & Bulk Orders** (`/custom-orders`) | Custom & Bulk T-Shirt Printing in Sri Lanka | - Choose Your Print Method (DTF vs. Screen Print vs. Embroidery)<br>- Instant Bulk Price Estimator (LKR)<br>- Request a Quote or Send via WhatsApp<br>- Custom Order FAQs | - `DTF Printing (1+ Pieces)`<br>- `Screen Printing (20+ Pieces)`<br>- `Embroidery (6+ Pieces)`<br>- Estimator step titles |
| **Size Guide** (`/size-guide`) | T-Shirt Size Guide (`XS`–`XXL`) — Flat-Lay Measurements | - How to Measure Your Favourite Tee<br>- Oversized & Boxy Fit Size Chart (`cm` / `in`)<br>- Regular / Essentials Fit Size Chart (`cm` / `in`) | - Measurement definitions (`Chest / Pit-to-Pit`, `Body Length`, `Shoulder Width`) |
| **About & Quality** (`/about`) | Sri Lankan Craftsmanship & Combed Cotton Standards | - Why Fabric Weight (GSM) Matters<br>- Our Print & Stitch Standards<br>- Islandwide Fulfillment from Colombo | - `180 GSM Everyday Essentials`<br>- `220–240 GSM Heavyweight Streetwear`<br>- `Pre-Shrunk & Colourfast Finishing` |
| **Contact & FAQ** (`/contact`) | Contact Ceylon Tee Co. & Delivery FAQs | - Reach Us on WhatsApp or Send a Message<br>- Shipping, COD & Returns FAQ<br>- Custom Printing FAQ | - Contact channels (`WhatsApp 074 113 4881`, `Delivery Hours`) |

### 3.3 Internal Linking Plan

1. **Primary Header Navigation (Max 5–6 links):**
   - `Shop` (`/shop`)
   - `Oversized` (`/shop/oversized`)
   - `Essentials` (`/shop/essentials`)
   - `Custom & Bulk` (`/custom-orders`)
   - `Size Guide` (`/size-guide`)
   *(Keep `/about` and `/contact` in secondary nav / mobile drawer and footer to keep the mobile/desktop header uncluttered.)*
2. **Homepage Hub-and-Spoke Links:**
   - Hero primary CTA -> `/shop`; Hero secondary CTA -> `/custom-orders`.
   - 4 Category Gateway cards -> `/shop/oversized`, `/shop/graphic`, `/shop/essentials`, `/custom-orders`.
   - Fabric & Quality strip CTA -> `/about`.
   - Trust/Delivery strip CTA -> `/contact#faq`.
3. **Contextual Cross-Links (High SEO & Conversion Value):**
   - Every **PDP** links back to its parent collection via **Breadcrumb** (`Home > Shop > Oversized > [Product]`), links to `/size-guide` beside the size selector, and includes 3–4 **Related Products** (`/products/[other-slug]`).
   - **Essentials / Shop** pages include a subtle banner link to `/custom-orders` for team/event bulk buyers.
   - **Custom & Bulk Orders** page links to `/size-guide` for corporate/event sizing breakdowns and `/about` for 180–240 GSM blank specs.
4. **Footer Link Architecture (4 Columns):**
   - **Shop:** All T-Shirts (`/shop`), Oversized Tees (`/shop/oversized`), Graphic Tees (`/shop/graphic`), Everyday Essentials (`/shop/essentials`)
   - **Custom & Bulk:** Custom Printing (`/custom-orders`), DTF & Screen Print Guide (`/custom-orders#print-methods`), Size Guide (`/size-guide`)
   - **Support:** Contact & FAQs (`/contact`), Shipping & COD Policy (`/contact#shipping`), Returns & Exchanges (`/contact#returns`), About & Fabric Quality (`/about`)
   - **Connect & Credits:** WhatsApp Order (`https://wa.me/94741134881`), Instagram/Social placeholders, and **Infinite Design** footer credit (`https://infiniteweb.dev/` — see Section 7.4).

---

## 4. Metadata, Open Graph & Twitter Card Templates

### 4.1 Global Defaults (`<head>`)

- `<meta charSet="utf-8" />`
- `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />`
- `<meta name="theme-color" content="#111111" />` *(align with UI/UX dark ink/brand color)*
- `<link rel="canonical" href="${canonicalUrl}" />`
- Default OG tags inherited unless overridden:
  - `og:site_name`: `Ceylon Tee Co.`
  - `og:locale`: `en_LK`
  - `twitter:card`: `summary_large_image`
- **Title Tag Length Target:** `50–60` characters (hard ceiling ~`65` chars so SERP titles do not truncate awkwardly).
- **Meta Description Length Target:** `140–158` characters.

### 4.2 Per-Page Metadata Templates

#### 1. Home (`/`)
- **Title:** `Ceylon Tee Co. | Combed Cotton & Custom T-Shirts Sri Lanka` *(58 chars)*
- **Meta Description:** `Shop 180–240 GSM oversized, graphic, and plain cotton t-shirts in Sri Lanka from Rs. 2,400. Order custom bulk prints via WhatsApp or Cash on Delivery.` *(153 chars)*
- **OG Title:** `Ceylon Tee Co. — Heavyweight & Custom T-Shirts in Sri Lanka`
- **OG Description:** `Premium combed cotton tees in XS–XXL plus fast DTF, screen print & embroidery bulk orders. Islandwide COD & WhatsApp ordering.`
- **OG Type:** `website`
- **OG Image:** `${SITE_URL}/og/home-ceylon-tee.jpg` (`1200×630`px)

#### 2. Shop All (`/shop`)
- **Title:** `Shop All T-Shirts in Sri Lanka (LKR) | Ceylon Tee Co.` *(53 chars)*
- **Meta Description:** `Browse oversized, graphic, and everyday basic cotton tees in XS–XXL. Clear flat-lay sizing, LKR pricing, and islandwide Cash on Delivery across Sri Lanka.` *(157 chars)*
- **OG Type:** `website`
- **OG Image:** `${SITE_URL}/og/shop-catalog.jpg` (`1200×630`px)

#### 3. Collection Pages (`/shop/[category]`)
Use dynamic templates per category:
- **Oversized (`/shop/oversized`):**
  - **Title:** `Oversized T-Shirts Sri Lanka (220 GSM) | Ceylon Tee Co.` *(55 chars)*
  - **Meta Description:** `Shop boxy 220–240 GSM combed cotton oversized t-shirts in Sri Lanka. Breathable drop-shoulder fit in XS–XXL with islandwide COD and WhatsApp ordering.` *(152 chars)*
- **Graphic (`/shop/graphic`):**
  - **Title:** `Graphic T-Shirts Sri Lanka | Streetwear & DTF | Ceylon Tee Co.` *(62 chars)*
  - **Meta Description:** `Discover bold Sri Lankan graphic tees printed on heavyweight combed cotton. Crisp colourfast prints, LKR pricing, and fast Colombo & islandwide delivery.` *(155 chars)*
- **Essentials (`/shop/essentials`):**
  - **Title:** `Plain Cotton T-Shirts & Packs Sri Lanka | Ceylon Tee Co.` *(56 chars)*
  - **Meta Description:** `Everyday 180 GSM combed cotton crew neck t-shirts built for Sri Lanka's climate. Shop single tees or value packs with Cash on Delivery and 7-day exchanges.` *(155 chars)*
- **Generic Collection Fallback:**
  - **Title:** `${category.name} T-Shirts Sri Lanka | Ceylon Tee Co.`
  - **Meta Description:** `Shop ${category.name} cotton t-shirts in Sri Lanka (${category.gsmRange} GSM, XS–XXL) starting at Rs. ${category.minPriceLkr}. Islandwide COD & WhatsApp quick order.`

#### 4. Product Detail Page (`/products/[slug]`)
- **Title Template:** `${product.name} (${product.gsm} GSM) — Rs. ${product.priceFormatted} | Ceylon Tee Co.`
  - *Example:* `Obsidian Heavyweight Oversized Tee (220 GSM) | Ceylon Tee Co.` *(61 chars — omit price in `<title>` if product name > 38 chars to keep title <= 62 chars)*
- **Meta Description Template:** `Buy ${product.name} in Sri Lanka for Rs. ${product.priceFormatted}. ${product.gsm} GSM ${product.fabric} (${product.fit} fit, XS–XXL). Islandwide COD & WhatsApp order.`
- **OG Type:** `product` (with `product:price:amount` = `${product.price}` and `product:price:currency` = `LKR`)
- **OG Image:** `${SITE_URL}${product.primaryImage}` (high-res `1200×1200` or `1200×1500` clean product photo, fallback `${SITE_URL}/og/default-product.jpg`)

#### 5. Custom & Bulk Orders (`/custom-orders`)
- **Title:** `Custom & Bulk T-Shirt Printing Sri Lanka | Ceylon Tee Co.` *(57 chars)*
- **Meta Description:** `Order custom printed t-shirts in Colombo & islandwide. Instant LKR bulk quote estimator for DTF (1+), Screen Print (20+), and Embroidery (6+).` *(146 chars)*
- **OG Type:** `website`
- **OG Image:** `${SITE_URL}/og/custom-bulk-printing.jpg` (`1200×630`px)

#### 6. Size Guide (`/size-guide`)
- **Title:** `T-Shirt Size Guide (XS–XXL in cm & in) | Ceylon Tee Co.` *(55 chars)*
- **Meta Description:** `Check flat-lay chest, length, and shoulder measurements in cm and inches for Regular and Oversized Ceylon Tee Co. t-shirts before you order.` *(143 chars)*

#### 7. About & Fabric Quality (`/about`)
- **Title:** `180–240 GSM Combed Cotton Quality | Ceylon Tee Co. Sri Lanka` *(60 chars)*
- **Meta Description:** `Learn how Ceylon Tee Co. selects breathable 180–240 GSM combed cotton, pre-shrunk finishes, and durable DTF/screen prints for Sri Lanka's climate.` *(148 chars)*

#### 8. Contact & FAQ (`/contact`)
- **Title:** `Contact, Delivery & COD FAQs | Ceylon Tee Co. Sri Lanka` *(55 chars)*
- **Meta Description:** `Questions on Colombo 1–2 day delivery, islandwide COD, 7-day size exchanges, or WhatsApp orders? Contact Ceylon Tee Co. on 074 113 4881.` *(140 chars)*

---

## 5. `robots.txt` and `sitemap.xml` Requirements

### 5.1 `robots.txt` Specification

Must be served at `${SITE_URL}/robots.txt` (`Content-Type: text/plain; charset=utf-8`):

```txt
User-agent: *
Allow: /
Disallow: /api/
Disallow: /cart
Disallow: /checkout
Disallow: /order-confirmation
Disallow: /*?*sort=
Disallow: /*?*color=
Disallow: /*?*size=
Disallow: /*?*minPrice=
Disallow: /*?*maxPrice=

Sitemap: https://ceylonteeco.lk/sitemap.xml
```

> **Implementation Note:** Replace `https://ceylonteeco.lk` dynamically from `NEXT_PUBLIC_SITE_URL` / `VITE_SITE_URL` during build or via Next.js `app/robots.ts`. In preview/staging environments (e.g., `*.vercel.app`), optionally disallow `/` via `X-Robots-Tag: noindex, nofollow` header or staging `robots.txt` so test previews are never indexed.

### 5.2 `sitemap.xml` Specification

Must be served at `${SITE_URL}/sitemap.xml` (`Content-Type: application/xml; charset=utf-8`) and generated dynamically (via Next.js `app/sitemap.ts` or build-time generator script for Vite) from the canonical route list + product catalog JSON/API.

**Required URLs & Priorities:**

| URL Group | Example URL | `changefreq` | `priority` | `lastmod` Source |
| --- | --- | --- | --- | --- |
| Home | `${SITE_URL}/` | `weekly` | `1.0` | Build / latest catalog update |
| Custom & Bulk Orders | `${SITE_URL}/custom-orders` | `monthly` | `0.9` | Static / last content update |
| Shop All & Collections | `${SITE_URL}/shop`, `/shop/oversized`, `/shop/graphic`, `/shop/essentials` | `daily` | `0.9` | Latest product update |
| Product Detail Pages | `${SITE_URL}/products/[slug]` (all active SKUs) | `weekly` | `0.8` | `product.updatedAt` or build date |
| Size Guide | `${SITE_URL}/size-guide` | `monthly` | `0.6` | Static / last update |
| Contact & FAQ | `${SITE_URL}/contact` | `monthly` | `0.6` | Static / last update |
| About & Quality | `${SITE_URL}/about` | `monthly` | `0.5` | Static / last update |

**Exclusion Rules:**
- **Never** include `/cart`, `/checkout`, `/order-confirmation`, `/api/*`, or query-parameter filter URLs in `sitemap.xml`.
- Only include URLs returning HTTP `200 OK` and matching each page's `<link rel="canonical">`.

---

## 6. JSON-LD Structured Data Templates

Embed valid JSON-LD inside `<script type="application/ld+json">` on the corresponding pages. All templates below must pull live values from the site config / product catalog.

### 6.1 `Organization` + `ClothingStore` (Home & Global Layout)

Place on `/` (or layout with `@id` reference so product/breadcrumb schemas can link to `#organization`):

```json
{
  "@context": "https://schema.org",
  "@type": ["ClothingStore", "Organization"],
  "@id": "https://ceylonteeco.lk/#organization",
  "name": "Ceylon Tee Co.",
  "url": "https://ceylonteeco.lk",
  "logo": "https://ceylonteeco.lk/images/brand/logo.png",
  "description": "Sri Lankan retail and custom bulk T-shirt store offering 180-240 GSM combed cotton tees, DTF, screen printing, and embroidery with islandwide Cash on Delivery.",
  "telephone": "+94741134881",
  "priceRange": "LKR 2400 - LKR 4500",
  "currenciesAccepted": "LKR",
  "paymentAccepted": "Cash, Bank Transfer, Card, PayHere",
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Colombo",
    "addressRegion": "Western Province",
    "addressCountry": "LK"
  },
  "areaServed": {
    "@type": "Country",
    "name": "Sri Lanka"
  },
  "contactPoint": {
    "@type": "ContactPoint",
    "telephone": "+94741134881",
    "contactType": "customer service",
    "areaServed": "LK",
    "availableLanguage": ["en", "si", "ta"]
  }
}
```

### 6.2 `Product` with `LKR` `Offer` (Product Detail Pages `/products/[slug]`)

Use per-SKU or product-level `Offer` with ISO `LKR` currency, `ItemAvailability` mapped from stock (`InStock` / `OutOfStock`), and Sri Lanka shipping/return policy details:

```json
{
  "@context": "https://schema.org",
  "@type": "Product",
  "@id": "https://ceylonteeco.lk/products/heavyweight-oversized-tee-obsidian#product",
  "name": "Obsidian Heavyweight Oversized Tee (220 GSM)",
  "description": "220 GSM 100% combed cotton drop-shoulder oversized T-shirt, pre-shrunk and breathable for Sri Lanka's climate. Available in XS to XXL.",
  "sku": "CTC-OVS-220-OBS",
  "image": [
    "https://ceylonteeco.lk/images/products/oversized-obsidian-front.webp",
    "https://ceylonteeco.lk/images/products/oversized-obsidian-back.webp"
  ],
  "brand": {
    "@type": "Brand",
    "name": "Ceylon Tee Co."
  },
  "material": "100% Combed Cotton (220 GSM)",
  "category": "Apparel & Accessories > Clothing > Shirts & Tops > T-Shirts",
  "offers": {
    "@type": "Offer",
    "url": "https://ceylonteeco.lk/products/heavyweight-oversized-tee-obsidian",
    "priceCurrency": "LKR",
    "price": "3450",
    "priceValidUntil": "2027-12-31",
    "availability": "https://schema.org/InStock",
    "itemCondition": "https://schema.org/NewCondition",
    "seller": {
      "@id": "https://ceylonteeco.lk/#organization"
    },
    "shippingDetails": {
      "@type": "OfferShippingDetails",
      "shippingRate": {
        "@type": "MonetaryAmount",
        "value": "350",
        "currency": "LKR"
      },
      "shippingDestination": {
        "@type": "DefinedRegion",
        "addressCountry": "LK"
      },
      "deliveryTime": {
        "@type": "ShippingDeliveryTime",
        "handlingTime": {
          "@type": "QuantitativeValue",
          "minValue": 0,
          "maxValue": 1,
          "unitCode": "DAY"
        },
        "transitTime": {
          "@type": "QuantitativeValue",
          "minValue": 1,
          "maxValue": 4,
          "unitCode": "DAY"
        }
      }
    },
    "hasMerchantReturnPolicy": {
      "@type": "MerchantReturnPolicy",
      "applicableCountry": "LK",
      "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
      "merchantReturnDays": 7,
      "returnMethod": "https://schema.org/ReturnByMail",
      "returnFees": "https://schema.org/ReturnShippingFees"
    }
  }
}
```

> **Note:** Do **not** include fake `aggregateRating` or `review` fields in `Product` schema unless real, verified user reviews are rendered visibly on the page.

### 6.3 `BreadcrumbList` (Collection Pages, PDPs & Content Pages)

Render visibly as an accessible `<nav aria-label="Breadcrumb">` and emit matching JSON-LD:

```json
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": "https://ceylonteeco.lk/"
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "Oversized Tees",
      "item": "https://ceylonteeco.lk/shop/oversized"
    },
    {
      "@type": "ListItem",
      "position": 3,
      "name": "Obsidian Heavyweight Oversized Tee",
      "item": "https://ceylonteeco.lk/products/heavyweight-oversized-tee-obsidian"
    }
  ]
}
```

### 6.4 `FAQPage` (Contact/FAQ `/contact` & Custom Orders `/custom-orders`)

Only mark up questions and answers that are **visibly rendered** on the page:

```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Do you offer Cash on Delivery (COD) across Sri Lanka?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Ceylon Tee Co. offers islandwide Cash on Delivery (COD), Direct Bank Transfer, and quick WhatsApp ordering. Colombo & suburbs deliver in 1–2 working days, and outstation orders arrive in 2–4 working days."
      }
    },
    {
      "@type": "Question",
      "name": "What is the minimum order quantity (MOQ) for custom T-shirt printing?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "DTF (Direct-to-Film) printing starts from just 1 piece with no screen setup fee. Embroidery starts at 6 pieces, and bulk Screen Printing starts at 20 pieces for the lowest per-unit LKR pricing."
      }
    },
    {
      "@type": "Question",
      "name": "What is your size exchange policy?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "We offer a 7-day size or defect exchange on unworn, unwashed T-shirts with original tags intact. Courier services do not permit open-package try-ons at delivery, so exchanges are processed via reverse pickup."
      }
    }
  ]
}
```

---

## 7. Technical SEO, Core Web Vitals & Footer Credit Checklist

Frontend Dev and QA Tester should verify every item below before production launch.

### 7.1 Largest Contentful Paint (LCP <= 2.5s on 4G Mobile)

- [ ] **Hero image priority:** Apply `loading="eager"` and `fetchpriority="high"` (or Next.js `<Image priority />`) **only** to the above-the-fold Hero LCP image.
- [ ] **Below-the-fold lazy loading:** All catalog cards, quality section imagery, and secondary gallery slides use `loading="lazy"` and `decoding="async"`.
- [ ] **Modern image formats & responsive sizing:** Serve **WebP** or **AVIF** assets with explicit `sizes` attributes (e.g., `(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw` for product grid cards) so Android phones on Sri Lankan 4G do not download desktop-sized hero images.
- [ ] **Preconnect critical origins:** If loading Google Fonts, include `<link rel="preconnect" href="https://fonts.googleapis.com" />` and `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />` (or better, self-host fonts via `next/font`).

### 7.2 Cumulative Layout Shift (CLS <= 0.1)

- [ ] **Fixed image dimensions:** Every `<img>` and product card wrapper enforces explicit `aspect-ratio` (`aspect-[4/5]` or `aspect-[3/4]`) plus HTML `width` and `height` attributes.
- [ ] **Reserve vertical space for dynamic UI:** Give the top announcement bar, active filter chip strip, and sticky mobile header fixed or minimum heights so late hydration never pushes content down.
- [ ] **Font loading strategy:** Use `font-display: swap` and matched fallback font metrics to avoid layout jumps on initial render.
- [ ] **No layout-shifting banners:** Avoid injecting promotional popups/banners above existing content after load.

### 7.3 Mobile-First & Semantic Accessibility (Android `360px`–`412px`)

- [ ] **Semantic landmarks:** Every page uses one `<header>`, `<nav>`, `<main>`, and `<footer>`. Product grids use `<ul>`/`<li>` or clean `<article>` cards; navigation uses real `<a href="...">` links (never `<div onClick>` for crawlable links).
- [ ] **Descriptive `alt` attributes:** Every product image has descriptive alt text (e.g., `"Ceylon Tee Co. 220 GSM Obsidian Black Oversized T-Shirt front view"`). Decorative icons use `aria-hidden="true"` or `alt=""`.
- [ ] **Zero horizontal overflow:** `document.documentElement.scrollWidth <= window.innerWidth` at `360px`, `390px`, and `412px`.
- [ ] **Tap targets:** Color swatches, size pills (`XS`–`XXL`), and footer links maintain `>= 44×44px` interactive hit area on mobile.

### 7.4 Infinite Design Footer Credit Link Specification

Per `docs/PROJECT_PLAN.md` and `docs/00-devops-plan.md`, the footer must include the **Infinite Design** credit linking to `https://infiniteweb.dev/` using clean, accessible, standards-compliant attributes:

```html
<p class="text-xs text-neutral-400">
  Design by
  <a
    href="https://infiniteweb.dev/"
    target="_blank"
    rel="noopener noreferrer"
    class="underline underline-offset-4 hover:text-white transition-colors"
  >
    Infinite Design
  </a>
</p>
```

**Attribute Rules:**
1. **`href="https://infiniteweb.dev/"`** — Exact HTTPS URL with trailing slash (matches `PROJECT_PLAN.md`).
2. **`target="_blank"`** — Opens in a new tab so shoppers do not lose their cart or browsing session.
3. **`rel="noopener noreferrer"`** — Prevents `window.opener` tabnabbing and protects referrer privacy when opening an external origin.
4. **Anchor text:** Keep concise and natural (`Infinite Design`) rather than keyword-stuffed anchor text (e.g., avoid stuffing `"Best Web Design Sri Lanka"` inside the anchor so it stays clean and compliant with Google's Link Spam policies).
5. **Contrast & tap target:** Ensure WCAG AA text contrast against the footer background and adequate vertical padding (`py-2` / `inline-flex items-center min-h-[44px]` on mobile) so it passes mobile usability checks.

---

## 8. Implementation Verification Checklist (For Frontend & QA Handoff)

Before marking SEO complete in Phase 4 (`docs/06-qa-report.md`):

- [ ] Every indexable route (`/`, `/shop`, `/shop/*`, `/products/*`, `/custom-orders`, `/size-guide`, `/about`, `/contact`) has a unique `<title>`, `<meta name="description">`, `<link rel="canonical">`, and Open Graph tags.
- [ ] Exactly one `<h1>` per page; no skipped heading levels.
- [ ] `/robots.txt` and `/sitemap.xml` return HTTP `200`, valid syntax, and reference the canonical `SITE_URL`.
- [ ] JSON-LD blocks (`ClothingStore`/`Organization`, `Product` with `LKR` `Offer`, `BreadcrumbList`, `FAQPage`) pass Schema.org / Rich Results validation with zero errors.
- [ ] `LCP <= 2.5s`, `CLS <= 0.1`, and `0` horizontal overflow on `360px` Android Chrome.
- [ ] Footer displays `Infinite Design` linking to `https://infiniteweb.dev/` with `target="_blank" rel="noopener noreferrer"`.
