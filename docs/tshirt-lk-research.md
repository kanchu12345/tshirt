# Thread & Stitch — Template Audit, Color System & Workspace Inventory

- **Client Project:** Thread & Stitch (`H:\web developments\tshrits`)
- **Prepared By:** Web Researcher
- **Date:** 2026-12-07
- **Primary Layout Reference:** `https://tshirt.lk/` (Comfort Clothing Company (Pvt) Ltd)
- **Primary Visual / Color Reference:** `https://kanchu12345.github.io/business-bay/index.html` (`css/styles.css`)
- **Downstream Consumers:** UI/UX Designer, Copywriter, SEO Specialist, Frontend Dev, Backend Dev

---

## 1. Template Audit: `https://tshirt.lk/`

### 1.1 Overview & Business Model
- **Site Title:** `Custom T-Shirt Printing & Manufacturers in Sri Lanka`
- **Platform:** WordPress + Elementor + WooCommerce running in **catalog / B2B quote-only mode** (no cart, no checkout, no displayed unit prices on category grids or product pages).
- **Business Entity:** Comfort Clothing Company (Pvt) Ltd (`#186, Layards Broaday, Colombo 14. Sri Lanka.`).
- **Conversion Model:** Every product and navigation path funnels users to **Get a Quote** (`/get-a-quote/`), **Phone**, or **WhatsApp**.

---

### 1.2 Header & Navigation Structure
`tshirt.lk` uses a **two-tier desktop header** (with separate mobile/tablet drawer behavior):

1. **Top Utility & Brand Bar:**
   - **Left:** Phone numbers `+94 702 400 000 | +94 702 600 000` and email `info@tshirt.lk` (`mailto:info@tshirt.lk`).
   - **Center/Label:** `COMFORT CLOTHING COMPANY (PVT) LTD`.
   - **Right Utility Links:**
     - `Home` (`/`)
     - `About Us` (`/about/`)
     - `Gallery` (`/gallery/`)
     - `Blogs` (`/blog`)
     - `Contact Us` (`/contact/`)
     - `FAQ` (`/faq/`)
   - **Social Icons:** Facebook (`facebook.com/comfortclothingcompany`), Instagram (`instagram.com/comfortclothingcompany.lk/`), WhatsApp (`tel:+94702400000`).

2. **Main Category & CTA Bar:**
   - **Brand Logo:** `ww.tshirt.lk` (links to `https://tshirt.lk`).
   - **7 Primary Category Dropdowns (16 Subcategories total):**

| Top-Level Category | URL | Subcategories & URLs |
| :--- | :--- | :--- |
| **T-SHIRTS** | `/product-category/t-shirts/` | • Polo T-Shirts (`/product-category/t-shirts/polo-t-shirts/`)<br>• Single Jersey (`/product-category/t-shirts/single-jersey/`)<br>• Wetlook T-Shirts (`/product-category/t-shirts/wetlook-t-shirts/`)<br>• Baby Pique (`/product-category/baby-pique-t-shirts/`) |
| **SHIRTS** | `/product-category/shirts/` | • Oxford Shirts (`/product-category/shirts/oxford-shirts/`)<br>• 65/35 Shirts (`/product-category/shirts/65-35-shirts/`) |
| **INNER WEARS** | `/product-category/inner-wears/` | • Ladies Inner Wear (`/product-category/inner-wears/ladies-inner-wear/`) |
| **CAPS** | `/product-category/caps/` | • Chef Caps (`/product-category/caps/chef-cap/`)<br>• Twill Caps (`/product-category/caps/twill-cap/`) |
| **UNIFORMS** | `/product-category/uniforms/` | • Apron (`/product-category/uniforms/apron/`)<br>• Medical Coat (`/product-category/uniforms/medical-coat/`)<br>• Chef Coat / Pant (`/product-category/uniforms/chef-coat-pant/`)<br>• Steward Coat / Pant (`/product-category/uniforms/steward-coat-pant/`)<br>• Overall (`/product-category/uniforms/overall/`) |
| **PANTS** | `/product-category/pants/` | • Tricot Pant (`/product-category/pants/tricot-pant/`) |
| **GIFT ITEMS** | `/product-category/gift-items/` | • Bags (`/product-category/gift-items/bags/`)<br>• Pens (`/product-category/gift-items/pens/`)<br>• Bottle (`/product-category/gift-items/bottle/`)<br>• Flask (`/product-category/gift-items/flask/`)<br>• Flags (`/product-category/gift-items/flags/`) |

   - **Primary Header CTA Button:** `GET A QUOTE` (`/get-a-quote/`).

> **Category Alignment Note for Thread & Stitch:** `tshirt.lk` focuses heavily on B2B/uniforms (`Polo`, `Single Jersey`, `Wetlook`, `Baby Pique`, `Shirts`, `Caps`, `Uniforms`, `Pants`, `Gift Items`) and lacks dedicated top-level navigation for **Crew Neck**, **Hoodies**, **Screen Printing**, **Embroidery**, or **Bulk Corporate Orders** landing pages (though Embroidery & Screen Printing appear inside product specs and FAQs). Thread & Stitch should keep the clean multi-category top-bar structure while featuring **Crew Neck Tees**, **Polo T-Shirts**, **Hoodies**, **Caps**, **Uniforms**, and dedicated **Printing & Embroidery / Bulk Orders** pages.

---

### 1.3 Complete Homepage Section Hierarchy (Top to Bottom)
Elementor renders 12 top-level page blocks (combining desktop-only and mobile/tablet-only variants):

| Order | Section Name | Visibility | Layout & Content Details |
| :--- | :--- | :--- | :--- |
| **1** | **Hero Slider Carousel** | Desktop (`hidden-tablet hidden-mobile`) | 4 full-width slides with prev/next arrows and pagination dots:<br>1. **PROMOTIONAL T-SHIRTS** — *"We are one of the leading manufacturer of promotional T-Shirts in Sri Lanka"* + `Click Here` (`/product-category/t-shirts/`)<br>2. **JERSEY & SPORTS WEAR** — *"Modern printing methods to create the best sportsware to suit your requirements."* + `Click Here` (`/product-category/t-shirts/single-jersey/`)<br>3. **CORPORATE OFFICE WEARS** — *"We give you that prim & proper look that you can confidently carry to your office or business place."* + `Click Here` (`/product-category/uniforms/`)<br>4. **CAPS & GIFT ITEMS** — *"Offering promotional products, corporate gifts and marketing items for your business, brand or school"* + `Click Here` (`/product-category/gift-items/`) |
| **2** | **Mobile Hero Promo Cards** | Mobile/Tablet (`hidden-desktop`) | 3 stacked/grid cards replacing the desktop slider:<br>• `COLLARED T-SHIRTS` — *Premium Quality*<br>• `JERSEY T-SHIRTS` — *Design your own*<br>• `CUSTOMIZED CAPS` — *Best Price & Customized* |
| **3–5** | **Welcome / Company Intro Split** | Desktop (3) + Mobile/Tablet (4–5) | Two-column split (dual product/factory images on one side, text on the other):<br>• Eyebrow `H6`: `Welcome to www.tshirt.lk`<br>• `H1`: `High Quality Promotional T-shirts`<br>• Sub-headline: *"Let’s work together!!!"* (desktop) / *"Enjoy the walk with us!"* (mobile)<br>• Body: *"Comfort Clothing Pvt Ltd was formed with a vision to provide ready made garments to the retail market. The vision became reality with setting up of manufacturing unit with an output of superior quality garments at most competitive prices."*<br>• CTA: `View More` (`#`) |
| **6** | **Latest Featured Products Carousel** | All viewports | • `H2`: `Latest Featured Products`<br>• Intro: *"In our recent works, we’ve woven a tapestry of innovation and dedication, each project telling a unique story of creativity and excellence."*<br>• 6-slide image carousel (non-linked showcase figures): `Jersey`, `sports wear`, `Polo T-Shirts`, `uniform`, `inner-wear`, `caps` |
| **7–9** | **Trust / Value Proposition Strip** | Desktop 3-col (7) + Tablet 2+1 split (8–9) | 3 Trust Pillars with icons:<br>1. **Worldwide Shipping** — *"Best shipping services on your orders."*<br>2. **Satisfaction Guaranteed** — *"Best Price for your choices"*<br>3. **24/7 Customer Service** — `+94 773 505 399 | +94 777 397 097` |
| **10** | **Promotional Mid-Page CTA Banner** | All viewports | • Eyebrow: *"Looking for branded Promotional Products?"*<br>• `H3`: `We do what you Need?`<br>• Body: *"we ensure that the quality of our product meet up with the specification of our customers need. We want to delight and surprise our customer in a good way for our products to give 100% satisfaction in all way."* |
| **11** | **Our Value Customers (Logo Carousel)** | All viewports | • `H2`: `Our Value Customers`<br>• Subcopy: *"We take great pride in providing an excellent customer experience at tshirt.lk and always appreciate the opportunity to prove ourselves to you."*<br>• 34-logo corporate client carousel including: **Dialog, Delmege, Athavan News, SriLankan Airlines, AIA, CEB, Toyota, Sri Lanka Post, USA Embassy, Wijeya Newspapers, CBL, AEN Palm Oil, TFO, SLIIT, Janatha Steels, Pership, OOCL, SSL, Rupavahini, The Kingsbury, MMBL Pathfinder, Jones, MELWA, Development Lotteries Board (Sanvardhana Lotharai), Ceylon Beverage, Ceylon Beverage Can, Aitken Spence, BCAS Campus, FPA, Innodata, Lankadeepa, Maliban, Ceylon Petroleum**. |
| **12** | **Client Testimonials Carousel** | All viewports | • Eyebrow: *"What clients say about Us"*<br>• `H2`: `Kind words from Happy clients recently`<br>• 3-slide carousel:<br>1. **Delmege** — *"Exceptional Quality and Timely Delivery"* (softness of fabric, durability of print)<br>2. **CWIT** — *"Fashion Forward and Unique: TShirt.lk Stands Out!"*<br>3. **Maliban** — *"TShirt.lk: Elevating Promotional Merchandise to New Heights"* (custom promotional gift items) |
| **Global** | **Floating Utilities** | All pages | • Bottom-right **WhatsApp us** floating widget (`generic` clickable widget)<br>• **Scroll to top** button |

---

### 1.4 Pricing, Catalog & Order Flow Audit
1. **Category Pages (`/product-category/t-shirts/`):**
   - WooCommerce archive with sort dropdown (`Default`, `Popularity`, `Average rating`, `Latest`, `Price low to high`, `Price high to low`), `Grid` / `List` toggle, and left sidebar category filter checkboxes (`Polo T-Shirts`, `Single Jersey`).
   - **No prices shown** on product cards; each card uses `Read more about “[Product Name]”` linking to the PDP.
   - Products are organized by fabric + color SKU (e.g., *Army Green Polo T-Shirt*, *Blood Red Single Jersey*, *Baby Pique Crew Necked Tshirt*).
2. **Product Detail Page (`/product/army-green-polo-t-shirt/`):**
   - Breadcrumb / category link (`POLO T-SHIRTS`), product title (`ARMY GREEN POLO T-SHIRT`), zoomable image.
   - Short specification bullet block:
     - `Colour : Army Green`
     - `Thickness : 220/230 GSM`
     - `Fabric : 65/35 Polyester / Cotton Pique`
     - `MOQ : 50 pcs`
     - `Logo type : Embroidery / Screen Printing`
   - Tabs: `Additional information` (Category/Subcategory table) and `Reviews (0)`.
   - **No price, no size selector, no Add to Cart** — relies on header `GET A QUOTE` or floating `WhatsApp us`.
3. **Quote Request Flow (`/get-a-quote/`):**
   - Left column: *"Any questions? Please Contact us"* + Facebook & Instagram links.
   - Right column: *"Get a Quotation Free"* form with:
     - `Name *` (text)
     - `E-Mail *` (email)
     - `Contact Number *` (text)
     - `Type of Category *` (select: `T-Shirts`, `Shirts`, `Uniforms`, `Pants`, `Caps`, `Inner Wears`, `Gift Items`)
     - `Type Of Clothing` (text)
     - `Quantity *` (select: `Minimum order 100 Qty`, `100`, `200`, `300`, `400`, `500`, `Above 500 Pcs`) *(Note: PDP says MOQ 50 pcs while quote form says Minimum order 100 Qty — an inconsistency Thread & Stitch should avoid.)*
     - `Message` (textarea)
     - Submit button: `REQUST FOR QUOTATION` (note typo on live site).

---

### 1.5 FAQ Page (`/faq/`) Audit
The `/faq/` page presents **15 accordion Q&As** covering company identity, catalog, printing, quoting, pricing, artwork, delivery, and QA:
1. What kind of company is Tshirt.lk? (Custom apparel, T-shirts, uniforms, caps, branded clothing)
2. What are some of the products sold? (Polo T-shirts, printed & wetlook T-shirts, shirts, inner wear, caps, uniforms, pants, custom gift items)
3. Do they offer printing and branding? (Yes — corporate, event, team, promotional)
4. Printing and decoration methods? (Modern printing for promotional tees, sportswear, embroidery, personal branding)
5. Tailor-made designs? (Yes — in-house design or customer artwork)
6. How to request a quote? ("Get a Quote" button, phone, or WhatsApp)
7. How are prices set? (Garment type, printing/branding method, quantity, customization level, order size)
8. Bulk / corporate discounts? (Yes — tiered pricing advantage for bulk/corporate/institutional orders)
9. Personal logo / artwork? (Yes — print or embroider custom logos)
10. Custom color & style? (Yes — fabric color & type such as polo, jersey, wetlook)
11. Multi-color / complex prints? (Yes)
12. Delivery throughout Sri Lanka? (Yes — islandwide + global shipping)
13. Doorstep delivery? (Yes)
14. International shipping? (Yes — for selected orders by product type & size)
15. Quality assurance? (Durable fabrics, dependable print quality, customer satisfaction)

---

### 1.6 Footer Structure
`tshirt.lk` uses a **4-column footer** + bottom copyright bar:
1. **Column 1 — `Comfort Clothing Company (Pvt) Ltd`:** Short company vision paragraph.
2. **Column 2 — `T-Shirt.lk` (Quick Links):** `Home`, `About Us`, `Gallery`, `Blogs`, `Contact Us`, `FAQ`.
3. **Column 3 — `Find It Fast` (Categories):** `T-Shirts`, `Shirts`, `Uniforms`, `Pants`, `Caps`, `Inner Wears`, `Gift Items`.
4. **Column 4 — `Get In Touch`:**
   - Company Name: `Comfort Clothing Company (Pvt) Ltd`
   - Address: `#186, Layards Broaday, Colombo 14. Sri Lanka.`
   - Landline: `+94 244 4 033 | +94 243 6 474`
   - 24/7 Support Mobile: `+94 773 505 399 | +94 777 397 097`
   - Email: `info@tshirt.lk`
5. **Bottom Bar:** `Copyright @ 2024 tshirt.lk. All rights reserved.`

---

### 1.7 Key UX/UI Gaps on `tshirt.lk` (Opportunities for Thread & Stitch)
- **Visual & Copy Polish:** Multiple broken links (`View More` points to `#`), duplicate hidden mobile/desktop DOM blocks, typos (`Layards Broaday`, `REQUST FOR QUOTATION`, `Boold Red`), unlinked featured product carousel cards, and no visible `GET A QUOTE` CTA inside the mid-page banner.
- **No Self-Serve Transparency:** No LKR price indicators, no live bulk tier estimator, no fabric GSM comparison or size chart (`XS–XXL`) on product pages.
- **No Hybrid Retail + B2B Flow:** Only handles 50–100+ MOQ inquiries; Thread & Stitch can offer **both** `tshirt.lk`-style B2B/Corporate Quote & Printing flows **and** instant LKR retail/small-batch ordering + WhatsApp pre-filled summaries.

---

## 2. Color Palette & Design System Reference: Business Bay

Extracted verbatim from `https://kanchu12345.github.io/business-bay/index.html` and `https://kanchu12345.github.io/business-bay/css/styles.css` (67,868 bytes).

### 2.1 Exact CSS Custom Properties (`:root`)

```css
:root {
  /* Core Brand Palette */
  --bb-navy-deep: #06142B;        /* Midnight Navy — top bar, dark hero bg, dark footer, primary headings */
  --bb-navy: #002048;             /* Brand Navy — split cards, featured plan header, KPI strip */
  --bb-cobalt: #004A99;           /* Royal Cobalt — primary buttons, eyebrows, active nav, top borders */
  --bb-cobalt-hover: #003875;     /* Cobalt Hover — primary button hover state */
  --bb-sky: #56B4F9;              /* Accent Sky — dark-surface highlights, icons, eyebrow on dark, hover links */
  --bb-silver: #B8C2CC;           /* Metallic Silver — muted text on dark, dot-grid pattern, footer copy */
  --bb-ice: #F4F7FA;              /* Ice — alternating light section background, subtle pill/icon surfaces */
  --bb-white: #FFFFFF;            /* Pure White — page canvas, cards, sticky header, light text on dark */

  /* Semantic Text & Surface Tokens */
  --bb-text-primary: #06142B;     /* Headings & high-contrast ink on light surfaces */
  --bb-text-body: #334155;        /* Body copy on light surfaces (Slate 700) */
  --bb-text-muted: #526071;       /* Secondary captions & labels on light surfaces */
  --bb-text-on-dark: #E2E8F0;     /* Body copy on Midnight/Brand Navy surfaces */
  --bb-border-light: #DCE3EB;     /* Hairline borders on light cards & header */
  --bb-border-dark: rgba(184, 194, 204, 0.24); /* Hairlines on dark backgrounds */

  /* Functional / Channel Tokens */
  --bb-whatsapp: #25D366;
  --bb-whatsapp-hover: #1EBE57;
  --bb-focus-ring: 0 0 0 3px rgba(86, 180, 249, 0.55);

  /* Typography */
  --font-heading: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  --font-body: 'Inter', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;

  --text-h1: clamp(2rem, 1.5rem + 2.2vw, 3.375rem);
  --text-h2: clamp(1.625rem, 1.3rem + 1.4vw, 2.5rem);
  --text-h3: clamp(1.125rem, 1.05rem + 0.4vw, 1.375rem);
  --text-h4: clamp(1rem, 0.95rem + 0.25vw, 1.125rem);
  --text-eyebrow: 0.8125rem;
  --text-body: clamp(0.9375rem, 0.9rem + 0.2vw, 1rem);
  --text-sm: 0.875rem;

  /* Container & Spacing */
  --container-max: 1140px;
  --gutter-desktop: 24px;
  --gutter-mobile: 16px;
  --section-py-desktop: 80px;
  --section-py-mobile: 52px;

  /* Radii */
  --radius-sm: 6px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-pill: 9999px;

  /* Elevation Shadows */
  --shadow-card: 0 4px 16px rgba(6, 20, 43, 0.06);
  --shadow-card-hover: 0 16px 32px rgba(6, 20, 43, 0.14);
  --shadow-pillar: 0 24px 48px rgba(6, 20, 43, 0.28);
  --shadow-floating: 0 10px 25px rgba(6, 20, 43, 0.25);

  /* Z-Index Layers */
  --z-base: 1;
  --z-overlap: 10;
  --z-header: 100;
  --z-dropdown: 150;
  --z-drawer: 200;
  --z-modal: 300;
  --z-fab: 999;

  /* Motion & Easing */
  --ease-out-expo: cubic-bezier(0.22, 1, 0.36, 1);
  --dur-fast: 200ms;
  --dur-base: 350ms;
  --dur-reveal: 600ms;
}
```

### 2.2 Typography & Google Fonts Import
- **Fonts:**
  `https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap`
- **Heading Style:** `Plus Jakarta Sans`, weight `700`/`800`, `line-height: 1.12` (H1) / `1.18` (H2).
- **Eyebrow Style:** `Plus Jakarta Sans`, `0.8125rem`, `700`, uppercase, `letter-spacing: 0.12em`, color `--bb-cobalt` (on light) or `--bb-sky` (on dark).
- **Body Style:** `Inter`, `clamp(0.9375rem, 0.9rem + 0.2vw, 1rem)`, `line-height: 1.6`, color `--bb-text-body` (`#334155`).

### 2.3 Button System & Interactive Variants

| Class | Background | Text Color | Border | Hover State | Dimensions & Radius |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `.btn` (base) | — | — | `2px solid transparent` | — | `min-height: 48px`, `padding: 12px 26px`, `radius: 6px`, `font: 700 0.9375rem Plus Jakarta Sans`, `letter-spacing: 0.02em` |
| `.btn-primary` | `#004A99` (`--bb-cobalt`) | `#FFFFFF` | `#004A99` | `#003875`, `translateY(-2px)`, `shadow: 0 8px 20px rgba(0, 74, 153, 0.28)` | Standard `.btn` |
| `.btn-white` | `#FFFFFF` | `#06142B` | `#FFFFFF` | `#F4F7FA`, `translateY(-2px)`, `shadow: 0 8px 20px rgba(6, 20, 43, 0.25)` | Standard `.btn` (used on dark hero/CTA strips) |
| `.btn-ghost-light` | `rgba(255, 255, 255, 0.08)` | `#FFFFFF` | `rgba(184, 194, 204, 0.65)` | `rgba(255, 255, 255, 0.16)`, border `#FFFFFF`, `translateY(-2px)` | Standard `.btn` (secondary CTA on dark hero) |
| `.btn-outline-navy` | `transparent` | `#06142B` | `#004A99` | bg `#004A99`, text `#FFFFFF`, `translateY(-2px)` | Standard `.btn` |
| `.btn-outline-sky` | `transparent` | `#FFFFFF` | `2px solid #56B4F9` | bg `#004A99`, border `#004A99` | `min-height: 44px`, `padding: 10px 22px` |
| `.btn-sm` | — | — | — | — | `min-height: 44px`, `padding: 10px 18px`, `font-size: 0.875rem` |

### 2.4 Signature Surface & Gradient Patterns (For UI/UX Designer)
1. **Top Utility Bar (`.top-bar`):** Background `#06142B`, text `#E2E8F0`, left accent `#B8C2CC`, icons `#56B4F9`, border-bottom `1px solid rgba(184, 194, 204, 0.24)`.
2. **Sticky White Header (`.site-header`):** Background `#FFFFFF`, border-bottom `1px solid #DCE3EB`, scrolled shadow `0 4px 20px rgba(6, 20, 43, 0.1)`. Active nav link has `#004A99` text + 3px pill underline; dropdowns have `border-top: 3px solid #004A99` and `#56B4F9` bullet dots.
3. **Hero Banner (`.hero`):** Base `#06142B` with directional overlay `linear-gradient(135deg, rgba(6, 20, 43, 0.92) 0%, rgba(0, 32, 72, 0.8) 55%, rgba(0, 74, 153, 0.56) 100%)`. Eyebrow pill: `rgba(86, 180, 249, 0.14)` bg, `1px solid rgba(86, 180, 249, 0.42)` border, `#56B4F9` text.
4. **Overlapping Trust Pillar Cards (`.pillar-card`):** Gradient `linear-gradient(160deg, rgba(0, 32, 72, 0.97) 0%, rgba(6, 20, 43, 0.99) 100%)`, `border: 1px solid rgba(184, 194, 204, 0.25)`, `border-top: 3px solid #004A99` (hover `#56B4F9`), icon chip `rgba(86, 180, 249, 0.12)` with `#56B4F9` icon.
5. **Split About Card (`.who-we-are`):** Dotted radial silver grid (`#B8C2CC`) + `#004A99` corner frame behind image, overlapping `#002048` card with `border-left: 4px solid #56B4F9`.
6. **CTA Strip (`.cta-strip`):** `linear-gradient(135deg, #06142B 0%, #004A99 100%)`.
7. **Light Section Cards (`.service-detail-card`, `.amc-plan-card`):** White (`#FFFFFF`) on Ice (`#F4F7FA`) section background, `1px solid #DCE3EB`, hover `border-color: #004A99`, `translateY(-4px)`.
8. **4-Column Dark Footer (`.site-footer`):** Background `#06142B`, headings `#FFFFFF`, links `#B8C2CC` (hover `#56B4F9`), icons `#56B4F9`, bottom credit link `.infinite-credit-badge` in `#B8C2CC` with `#FFFFFF` brand name and `#56B4F9` hover state.

---

## 3. Existing `H:\web developments\tshrits` Workspace Inventory

The repository currently contains a completed **Ceylon Tee Co.** placeholder storefront built in Next.js App Router. Below is the exact inventory so the team knows what can be reused vs. what must be re-themed/replaced for **Thread & Stitch**.

### 3.1 `package.json` & Tooling
- **Package Name:** `ceylon-tee-co` (`0.1.0`, private)
- **Framework & Runtime:** `next` (`^15.1.6`), `react` (`^19.0.0`), `react-dom` (`^19.0.0`)
- **Styling & Icons:** `tailwindcss` (`^3.4.17`), `postcss` (`^8.4.49`), `autoprefixer` (`^10.4.20`), `lucide-react` (`^0.469.0`)
- **TypeScript / Lint:** `typescript` (`^5.7.3`), `eslint` (`^8.57.1`), `eslint-config-next` (`^15.1.6`)
- **Scripts:** `dev`, `build`, `start`, `lint`, `typecheck` (`tsc --noEmit`)
- **Config Files:** `next.config.ts` (`images: { unoptimized: true }`), `tsconfig.json`, `.eslintrc.json`, `postcss.config.mjs`, `.env.example` (currently sets `NEXT_PUBLIC_SITE_URL=https://ceylonteeco.lk`, `NEXT_PUBLIC_BRAND_NAME="Ceylon Tee Co."`, `NEXT_PUBLIC_WHATSAPP_NUMBER=94741134881`).

### 3.2 Styling & Theme Tokens (`tailwind.config.ts` & `src/app/globals.css`)
- **Fonts already configured in `src/app/layout.tsx`:** `Plus_Jakarta_Sans` (`--font-display`), `Inter` (`--font-sans`), and `JetBrains_Mono` (`--font-mono`) — **exact font match** with Business Bay (`Plus Jakarta Sans` + `Inter`).
- **Colors currently in `src/app/globals.css` (MUST BE REPLACED):** Currently uses the old warm streetwear palette (`--bg-canvas: #FAF9F6`, `--bg-ink: #111214`, `--accent-primary: #C8553D`, `--accent-whatsapp: #128C4A`).
- **`tailwind.config.ts`:** Maps semantic utilities (`canvas`, `surface`, `subtle`, `ink`, `text.*`, `accent.*`, `border.*`, `status.*`) directly to CSS variables in `globals.css`. Updating `:root` in `globals.css` (and extending with Business Bay navy/cobalt/sky tokens) will cleanly re-theme the app.

### 3.3 `data/` Directory (Contracts & Placeholder Data)
- **`data/contracts.ts` (546 lines):** Canonical TypeScript types & Sri Lanka constants:
  - `SIZE_ORDER` (`XS`–`XXL`), `SRI_LANKA_DISTRICTS` (25 districts), `SL_MOBILE_INPUT_REGEX`, delivery fees (`Rs. 7,500` free threshold, `Rs. 350` Colombo, `Rs. 550` outstation — note `src/lib/config.ts` has `450` for outstation while `contracts.ts` & `catalog.json` have `550`), `PrintMethod` (`'DTF' | 'SCREEN_PRINT' | 'EMBROIDERY'`), `PrintPlacement`, `GarmentStyleId`.
  - **Gap vs. `tshirt.lk`:** `CategorySlug` is locked to `'oversized' | 'graphic' | 'essentials' | 'bundles'`; needs expansion if Thread & Stitch adopts `tshirt.lk`'s full apparel categories (`t-shirts`, `polo`, `hoodies`, `shirts`, `uniforms`, `caps`, `pants`, `gift-items`).
- **`data/catalog.json` (919 lines):** Placeholder catalog for `Ceylon Tee Co.`:
  - `storeConfig`: Brand `"Ceylon Tee Co."`, WhatsApp `074 113 4881`, `Infinite Design` (`https://infiniteweb.dev/`) design credit, 25 districts.
  - `categories` (4): `oversized`, `graphic`, `essentials`, `bundles`.
  - `products` (8): `colombo-heavyweight-oversized-tee`, `galle-fort-mineral-wash-oversized-tee`, `island-rhythm-back-print-graphic-tee`, `kandy-mist-minimalist-crest-tee`, `pettah-street-type-graphic-tee`, `everyday-combed-crew-neck-tee`, `tropical-breathable-pocket-tee`, `everyday-essentials-3-pack-bundle`.
  - `sizeGuide`, `customPrinting`, `faqs` (9 items).

### 3.4 `src/` Routes & Components Inventory
- **App Router Pages (`src/app/`):**
  - `/` (`page.tsx` — 467 lines; currently uses Ceylon Tee Co. layout with `TeePreview` SVG/mockup cards, 4 fabric pillars, bestsellers, custom bulk banner, delivery/returns)
  - `/shop` (`shop/page.tsx`) & `/shop/[category]` (`shop/[category]/page.tsx`)
  - `/products/[slug]` (`products/[slug]/page.tsx`)
  - `/custom-orders` (`custom-orders/page.tsx` — can map to `tshirt.lk` `/get-a-quote/` flow)
  - `/about` (`about/page.tsx`)
  - `/contact` (`contact/page.tsx`)
  - `/faq` (`faq/page.tsx`)
  - `/size-guide` (`size-guide/page.tsx`)
  - `/cart` (`cart/page.tsx`) & `/checkout` (`checkout/page.tsx`)
  - SEO routes: `robots.ts`, `sitemap.ts`
- **Components (`src/components/`):**
  - `layout/`: `AnnouncementBar.tsx`, `SiteHeader.tsx`, `MobileNavDrawer.tsx`, `SiteFooter.tsx`
  - `product/`: `ProductCard.tsx`, `ProductDetailClient.tsx`
  - `shop/`: `ShopCatalogClient.tsx`
  - `custom/`: `CustomOrdersClient.tsx`
  - `cart/` & `checkout/`: `CartDrawer.tsx`, `CheckoutClient.tsx`
  - `contact/` & `size/`: `ContactFaqClient.tsx`, `SizeGuidePageClient.tsx`
  - `modals/`: `QuickViewModal.tsx`, `SizeGuideModal.tsx`
  - `ui/`: `SizePillSelector.tsx`, `TeePreview.tsx`, `ToastBanner.tsx`
- **Context & Lib (`src/context/`, `src/lib/`):**
  - `StoreContext.tsx`, `config.ts`, `copy.ts`, `format.ts`

### 3.5 Existing `docs/` Folder
Contains prior sprint documentation for the `Ceylon Tee Co.` build:
- `docs/PROJECT_PLAN.md`, `docs/00-devops-plan.md`, `docs/01-research.md`, `docs/02-ui-ux-spec.md`, `docs/03-copy-content.json`, `docs/03-copy-guide.md`, `docs/04-seo-spec.md`, `docs/05-backend-api.md`, `docs/06-qa-test-plan.md`.

---

## 4. Integration Recommendations for Thread & Stitch

1. **Structural Blueprint (`tshirt.lk` Layout, Upgraded):**
   - Adopt `tshirt.lk`'s B2B + promotional apparel architecture: **Top Utility Bar** (phone/email/company + utility links + socials) → **Sticky Category Nav + `GET A QUOTE` CTA** → **Hero Slider/Showcase** → **About / Manufacturing Intro Split** → **Featured Products Carousel/Grid** → **3–4 Trust Pillars** → **Promotional/Custom Order CTA Strip** → **Client Logo Marquee ("Our Valued Customers")** → **Client Testimonials** → **4-Column Dark Footer**.
   - Fix `tshirt.lk`'s gaps by retaining the existing app's **interactive LKR pricing / retail cart / WhatsApp quick-order** alongside the **Custom & Bulk Quote** flow (`/custom-orders` or `/get-a-quote`), plus real **Size Guide (`XS–XXL`)** and **15-item FAQ**.
2. **Color & Surface Mapping (Business Bay Tokens):**
   - Replace `globals.css` `:root` terracotta/charcoal palette with Business Bay's `#06142B` (Midnight Navy), `#002048` (Brand Navy), `#004A99` (Royal Cobalt), `#56B4F9` (Accent Sky), `#B8C2CC` (Metallic Silver), `#F4F7FA` (Ice), and `#FFFFFF` (White), plus `#25D366` WhatsApp FAB.
   - Keep `Plus Jakarta Sans` + `Inter` from `src/app/layout.tsx` (already matching Business Bay).
3. **Codebase Reuse Strategy:**
   - Keep the Next.js 15 + Tailwind + TypeScript foundation (`package.json`, `StoreContext.tsx`, `CartDrawer.tsx`, `SizeGuideModal.tsx`, `robots.ts`, `sitemap.ts`).
   - Replace all `Ceylon Tee Co.` branding, `.env.example`, `src/lib/config.ts`, `data/catalog.json`, `data/contracts.ts` (categories), and `docs/03-copy-content.json` with **Thread & Stitch** products (Crew Neck, Polo, Hoodies, Caps, Uniforms, Screen Printing, Embroidery, Bulk Corporate Orders).
