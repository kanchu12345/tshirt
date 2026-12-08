# Market & Competitor Research Report — Sri Lanka T-Shirts & Custom Apparel Storefront

- **Project:** Ceylon Tee Co. (Working Placeholder — `H:\web developments\tshrits`)
- **Phase:** Phase 1 — Discovery & Benchmarking
- **Prepared By:** Web Researcher
- **Date:** 2026-12-07
- **Downstream Consumers:** UI/UX Designer (`docs/02-ui-ux-spec.md`), Copywriter (`docs/03-copy-content.json`), SEO Specialist (`docs/04-seo-spec.md`)

---

## 1. Executive Summary & Market Positioning

Sri Lanka’s online T-shirt market splits cleanly into three proven demand segments:
1. **Streetwear & Heavyweight Lifestyle Tees** (e.g., Carnage, FOA Clothing): LKR 3,500–7,500+, driven by 200–240 GSM oversized silhouettes, drop scarcity, social proof, and BNPL installments (Koko/Mintpay).
2. **Everyday Basics & Multi-Packs** (e.g., Bear Appeal, Moose Clothing): LKR 990–2,500 single tees and LKR 4,999–5,799 3-packs, driven by fabric comfort, flat-lay size clarity, and bundle value.
3. **Custom & Bulk Event/Corporate Printing** (e.g., Online Tmart, Timely/DTF Printing SL, Tshirts.lk): Driven by fast WhatsApp quoting, transparent print-method guidance (DTF vs. Screen Print vs. Embroidery), and reliable islandwide delivery timelines.

**Recommended Positioning for Ceylon Tee Co.:**
Combine **modern Sri Lankan retail D2C polish** (clean product cards, GSM fabric specs, XS–XXL flat-lay size guides, COD + WhatsApp quick-order + PayHere-ready checkout) with a **streamlined Custom & Bulk Order estimator**—bridging the gap between lifestyle brands (which do not offer custom printing) and traditional local print shops (which rely on dated, text-heavy forms).

---

## 2. Competitor & Benchmark Analysis

### 2.1 Sri Lankan Retail & Streetwear Benchmarks

| Brand & URL | Positioning | Typical Price Range (LKR) | Key Strengths | Weaknesses / Gaps We Can Exploit |
| :--- | :--- | :--- | :--- | :--- |
| **Carnage** (`incarnage.com`) | Activewear & oversized streetwear lifestyle | Rs. 3,500 – 7,500+ (tees/tanks) | High-impact photography, clear Men/Women split, strong physical/online trust (Colombo & Kandy stores), supports Cards, Koko, Mintpay, and COD. | No custom/bulk printing flow; high price point leaves room for accessible Rs. 2,400–4,500 mid-tier quality tees. |
| **FOA Clothing** (`foaclothing.com`) | Heavyweight streetwear & fitness apparel | ~Rs. 3,500 – 4,500+ (220 GSM oversized graphic tees) | Explicitly highlights fabric weight (220 GSM) and bold graphic identity; supports Koko & Mintpay installments. | Focused narrowly on hype/gym aesthetic; limited utility for corporate, university, or everyday minimalist buyers. |
| **Moose Clothing** (`mooseclothing.lk`) | Everyday casuals, polos, basics & cricket merch | Rs. 990 – 3,500+ | Broad mass-market reach, accessible LKR pricing, clear Men/Women/Kids size charts, supports Cards, Koko, Mintpay, and islandwide COD. | Functional catalog feel lacks boutique storytelling, bundle configurators, or custom print services. |
| **Bear Appeal** (`bearappeal.com`) | Minimalist basics, essentials & multi-packs | Rs. 1,400 – 2,500 (single); Rs. 4,999 – 5,799 (3-packs) | Strong flat-lay garment measurement size guides across fits (regular, oversized, crop), multi-pack AOV strategy, FriMi/Bank Transfer/COD support. | COD restricted to Colombo & suburbs only (friction for outstation buyers); minimal streetwear/graphic variety. |
| **Kandy Selection** (`kandyselection.lk`) | High-volume multi-category local fashion retail | Rs. 1,500 – 4,500+ (casual tops/tees) | Familiar local navigation across departments and rapid seasonal catalog updates. | Generic multi-brand layout without deep fabric GSM details or fit-specific T-shirt guidance. |

### 2.2 Sri Lankan Custom & Bulk Print Benchmarks

| Provider & URL | Core Services | Ordering & UX Pattern | Key Takeaways |
| :--- | :--- | :--- | :--- |
| **Online Tmart** (`onlinetmart.lk`) | Corporate uniforms, bulk tees, Screen Print & DTF | WhatsApp-centric consultation (`+94`), category browsing, quote inquiries. | Local B2B/event buyers strongly prefer sending artwork and quantity directly on WhatsApp for fast turnaround confirmation. |
| **Timely / DTF Printing SL** (`timely.lk` / `dtfprinting.lk`) | Custom tees, polo embroidery, DTF sheets (A4/A3/meter) | Direct online artwork submission & printing method breakdown with factory-direct framing. | Explaining *why* to pick DTF (full-color/small batch) vs. Screen Print (large quantity solid colors) builds immediate buyer confidence. |
| **Tshirts.lk** (`t-shirts.lk`) | Corporate events, promotional tees, screen printing | Traditional service pages with contact/quote inquiry and islandwide delivery messaging. | Dated mobile UX; a modern mobile-first price estimator + WhatsApp pre-filled summary will outperform legacy quote forms. |

### 2.3 International E-Commerce & Custom Apparel Benchmarks

| Brand | Benchmark Strength | Specific UX Pattern to Adopt |
| :--- | :--- | :--- |
| **AS Colour** (`ascolour.com`) | Technical garment clarity | Prominent **GSM fabric weight** badges (e.g., `180 GSM Regular`, `220 GSM Heavyweight`) and crisp **flat-lay measurement tables** (pit-to-pit width, body length) on every tee. |
| **Represent** (`representclo.com`) | Streetwear visual gravity & fit clarity | High-contrast editorial imagery paired with explicit **fit profile guidance** (e.g., *Boxy / Oversized — size down for a closer fit*). |
| **Uniqlo** (`uniqlo.com`) | Catalog IA & return reduction | Clear separation of **garment measurements vs. body measurements**, dynamic color-swatch image switching, and scannable fabric composition bullets. |
| **True Classic** (`trueclassictees.com`) | Conversion & AOV optimization | High-visibility **multi-pack / bundle savings** near the primary CTA and prominent social proof counters. |
| **Custom Ink & RushOrderTees** (`customink.com`, `rushordertees.com`) | Self-serve bulk quoting | **Instant quantity price-break estimator**, explicit **print-method MOQs** (1+ for DTF/digital, 6–12+ for Screen Print & Embroidery), **target delivery date selector**, and **digital proof approval** before production. |

---

## 3. Essential User Journeys

### Journey A: Ready-to-Wear Retail Buyer (Mobile / Android First)
1. **Entry:** Lands on Home from Instagram/Google/WhatsApp link -> sees clear value prop (LKR pricing, 180–240 GSM combed cotton, islandwide delivery).
2. **Discovery:** Taps a collection tile (*Oversized*, *Graphic*, *Essentials*) or uses Shop filters (*Category*, *Fit*, *Size XS–XXL*, *Color*, *Price*).
3. **Evaluation (PDP):** Switches color swatches, checks GSM & fabric care specs, opens interactive **Size Guide** (`cm` / `in` flat-lay measurements), sees delivery ETA & COD/Koko/PayHere reassurance.
4. **Conversion:** Selects size (`XS`–`XXL`) and quantity -> **Add to Cart** (opens slide-over Cart Drawer) -> chooses either:
   - **Standard Checkout Form** (COD / Bank Transfer / PayHere-ready), or
   - **Order via WhatsApp** (one tap opens pre-filled WhatsApp message to `0741134881` with SKUs, sizes, colors, delivery area, and LKR total).

### Journey B: Custom / Bulk & Event Print Buyer
1. **Entry:** Clicks *Custom & Bulk Orders* in header, hero CTA, or homepage banner.
2. **Configure & Estimate:** Selects garment style (Crew Neck, Oversized, Polo), fabric weight, print method (DTF, Screen Print, Embroidery), and quantity tier (`1–11`, `12–49`, `50–99`, `100+`).
3. **Live Estimate:** Sees estimated LKR price-per-piece range, applicable MOQ note, and estimated production turnaround.
4. **Inquiry Submission:** Uploads/attaches artwork reference (PNG/SVG/PDF/AI) or describes placement (Front, Back, Sleeve), enters required delivery date & Sri Lankan contact details -> submits via **Quote Form** or **Send Quote on WhatsApp**.

### Journey C: Fit-Uncertain First-Time Shopper
1. **Friction Point:** Hesitates between `M` and `L` on an oversized tee due to lack of physical try-on and courier no-open-box rules.
2. **Resolution:** Taps **Size Guide** right beside the size selector -> compares flat-lay chest width & length in inches/cm against a tee they already own -> sees model height/weight & worn size + 7-day size-exchange policy -> proceeds to checkout with confidence.

---

## 4. Page & Component UX Benchmarks

### 4.1 Recommended Homepage Section Architecture
1. **Announcement Bar + Sticky Mobile Header:** Compact utility bar (`Islandwide Delivery · COD & WhatsApp Orders Available`), logo, primary nav (`Shop`, `Oversized`, `Essentials`, `Custom & Bulk`, `Size Guide`), search icon, and Cart Drawer trigger with item badge.
2. **Hero Banner:** Full-bleed mobile-first visual showcasing flagship tees with concise headline, LKR starting price cue, and dual CTAs (**Shop Collection** + **Custom / Bulk Orders**).
3. **Shop by Fit / Category Grid:** 4 visual gateway cards (*Oversized Tees*, *Graphic Tees*, *Everyday Essentials*, *Custom & Bulk*).
4. **Bestsellers / Featured Drops Grid:** 4–8 curated SKUs with interactive color swatches, `XS–XXL` availability hint, GSM badge, and quick-add trigger.
5. **Fabric & Print Quality Strip:** Visual 3–4 pillar breakdown (`180–240 GSM Combed Cotton`, `Breathable for SL Climate`, `Screen Print / DTF / Embroidery`, `Pre-Shrunk & Colourfast`).
6. **Custom & Bulk Orders Spotlight:** High-converting split banner explaining MOQs, bulk tier discounts, and direct WhatsApp/form quoting for teams, brands, and university/corporate events.
7. **Trust, Delivery & Social Proof:** Customer reviews, Colombo (1–2 days) vs. Outstation (2–4 days) courier promise, COD + 7-day exchange guarantee.
8. **Footer:** Structured columns (Shop, Custom Orders, Support/FAQ, Policies), Sri Lanka contact (`0741134881`), social links, and design credit for **Infinite Design** (`https://infiniteweb.dev/`).

### 4.2 Product Card Patterns
- **Consistent Aspect Ratio:** `4:5` or `3:4` portrait image container to prevent Cumulative Layout Shift (CLS) on mobile grids (2 columns on mobile `360px+`, 3–4 columns on tablet/desktop).
- **Interactive Color Swatches:** Up to 4–5 circular swatches directly on the card (minimum `24–28px` visual dot inside a `44×44px` tappable hit area on mobile), swapping the card image on tap.
- **Essential Metadata Only:** Fit/GSM micro-tag (e.g., `220 GSM · Oversized`), concise product title, LKR price (`Rs. 3,250` with optional strikethrough for bundle/sale), and subtle stock/new badge.
- **Quick-Add Behavior:** Avoid blind "Add to Cart" without size; either show a lightweight inline size pill row on desktop hover or open a fast bottom-sheet/quick-view modal on mobile tap.

### 4.3 Filtering & Sizing UX (`XS`–`XXL`)
- **Essential Filters:** Category, Fit (`Regular`, `Oversized`, `Boxy`), Size (`XS`, `S`, `M`, `L`, `XL`, `XXL`), Color, Price Range (LKR), and Sort (*Featured*, *Price: Low to High*, *Newest*).
- **Baymard Best Practices:**
  - Display live match counts inside filter options where possible (e.g., `Oversized (12)`).
  - Always render an **Applied Filters Overview** row (horizontally scrollable dismissible chips + *Clear All*) directly above the product grid when filters are active so mobile users never lose context inside a closed drawer.
- **Size Selector & Size Guide Modal:**
  - Render `XS` through `XXL` as accessible pill buttons (`min-height: 44px`), visually crossing out and disabling out-of-stock sizes rather than hiding them.
  - Include a **cm / inches toggle** in the Size Guide modal with three core garment measurements (**Chest / Pit-to-Pit**, **Body Length**, **Shoulder Width**) plus a 1-line flat-lay measurement tip (*"Lay your favorite tee flat and measure across the chest 1 inch below the armhole"*).

### 4.4 Custom & Bulk Print Inquiry Flow
- **Print Method Matrix (Educate Before Quoting):**
  - **DTF (Direct-to-Film):** Best for 1–25+ pieces, full-color photos/gradients, dark fabrics, no screen setup fees.
  - **Screen Printing:** Best for 20–500+ bulk batches with 1–4 solid colors; lowest unit cost at scale.
  - **Embroidery:** Best for 6+ polos, heavyweight tees, and corporate uniforms (premium stitched finish).
- **Frictionless Quote UX:**
  - Step 1: Select Garment Style & GSM + Print Method.
  - Step 2: Quantity Slider / Tier Picker (`10`, `25`, `50`, `100`, `250+`) showing **instant estimated LKR unit price band**.
  - Step 3: Artwork Upload (drag/drop or file picker with format/size hint; optional "Need Design Help?" checkbox) + Print Placement checkboxes (*Front Left Chest*, *Full Front*, *Full Back*, *Sleeve*).
  - Step 4: Contact & Delivery Date -> Dual action: **Request Official Quote** (saves inquiry & displays confirmation reference) OR **Send Details on WhatsApp** (pre-populated summary).

---

## 5. Sri Lanka E-Commerce Checkout, Payment & Logistics Patterns

### 5.1 Payment Methods & Conversion Hierarchy
| Method | Local Adoption & Role | UX & Operational Best Practice |
| :--- | :--- | :--- |
| **Cash on Delivery (COD)** | Dominant trust-builder for first-time Sri Lankan apparel buyers. | Offer islandwide (or clearly state any regional rules). Couriers charge merchants ~1.5–2% COD handling (min ~Rs. 100). **Crucial:** Require valid `07X` mobile number and state WhatsApp/SMS order confirmation before dispatch to prevent fake/unanswered deliveries (cuts RTO by up to 70%). |
| **WhatsApp Quick Order** | High-conversion channel for mobile social shoppers. | Provide a 1-tap **"Order via WhatsApp"** button on both Cart Drawer and Checkout that formats items, SKU/size/color, subtotal, delivery fee, and customer address into a clean message to `0741134881`. |
| **PayHere / Card & Wallet Gateway** | Standard SL online aggregator (Visa, Mastercard, AMEX, FriMi, Genie, eZ Cash, mCash). | Instant payment verification (1–3 day settlement). In MVP without live merchant keys, clearly implement the checkout option as **PayHere-ready** or cleanly toggleable alongside COD & Bank Transfer without dead/broken buttons. |
| **Direct Bank Transfer** | Common fallback for outstation buyers without cards. | Display clear bank account details (Account Name, Number, Bank, Branch) + Order Reference ID + slip upload or "Send Slip on WhatsApp" button so orders don't stall in unverified limbo. |
| **BNPL Badges (Koko / Mintpay)** | Widely expected on SL apparel sites (3 interest-free installments; boosts AOV ~35%). | Reserve UI space / informational badge on PDP & Cart (*"Split into 3 payments with Koko / Mintpay — Coming Soon / Supported at Launch"* depending on merchant onboarding). |

### 5.2 Delivery, Pricing & Return Benchmarks (LKR)
- **Currency Formatting:** Always display whole rupees cleanly for retail (`Rs. 2,850` or `LKR 2,850`, comma-separated thousands, avoiding unnecessary `.00` clutter on cards).
- **Shipping Benchmarks:**
  - **Colombo & Suburbs:** Rs. 350–400 base (up to 1 kg), **1–2 working days**.
  - **Outstation (Islandwide):** Rs. 500–600 base (up to 1 kg), **2–4 working days** (via Domex, Koombiyo, Pronto, PickMe Flash, etc.).
  - *Best Practice:* Use a simple **flat-rate islandwide fee** (e.g., **Rs. 350–400**) plus a **Free Delivery Threshold** (e.g., orders over **Rs. 7,500** or **3+ tees**) displayed in a Cart Drawer progress bar to lift AOV.
- **Return & Exchange Policy Clarity:**
  - Standard **7-to-14-day size/defect exchange** for unworn, unwashed items with original tags intact.
  - Explicitly note that local couriers **do not permit open-package try-ons at the doorstep**; exchanges are arranged via reverse pickup (customer covers two-way courier fee for size swaps; free for store defects).

---

## 6. Recommended MVP Feature List (Phased)

### Phase 1 / MVP (Must-Have at Launch)
- **Mobile-first Responsive Storefront** (`360px`–`1440px+`) with zero horizontal overflow.
- **Home Page** with Hero, Category/Fit Gateways, Bestsellers Grid, Fabric/GSM Quality Highlights, Custom Bulk Spotlight, Trust/Shipping Strip, and Footer (with Infinite Design credit).
- **Shop / Catalog Page** with Category, Fit, Size (`XS`–`XXL`), Color, Price filters, Applied Filter Chips, and Sort.
- **Product Detail Page (PDP) / Quick View** with multi-angle gallery, color swatches, `XS`–`XXL` size selector, GSM/care specs, interactive **Size Guide Modal** (`cm`/`in`), and delivery/exchange accordion.
- **Persistent Slide-Over Cart Drawer** with quantity controls, Free Delivery progress bar, LKR subtotal, and dual **Proceed to Checkout** / **Quick Order on WhatsApp** CTAs.
- **Sri Lanka Checkout Flow** supporting **Cash on Delivery (COD)**, **Direct Bank Transfer** (with reference & WhatsApp slip handoff), and **PayHere-ready** online payment architecture, with `07X` phone validation and district/city selector.
- **Custom & Bulk Order Page** with Print Method comparison (DTF / Screen Print / Embroidery), interactive LKR tier estimator, artwork file selector, and Form + WhatsApp quote submission.
- **About / Fabric Quality & Contact / FAQ Pages** covering 180–240 GSM specs, delivery timelines, and exchange rules.
- **SEO & Analytics Baseline:** Semantic HTML, Open Graph/meta tags, `robots.txt`, `sitemap.xml`, JSON-LD `Product` & `Store` schema.

### Phase 2 (Post-MVP Growth Enhancements)
- Live **PayHere**, **Koko**, and **Mintpay** gateway webhook integrations.
- Interactive **2D T-Shirt Mockup Previewer** (drag/place uploaded logo onto front/back tee canvas).
- Multi-pack **Bundle Builder** ("Pick any 3 Essentials for Rs. 5,499").
- Customer Accounts, Order Tracking lookup, and automated WhatsApp/SMS COD verification webhooks.

---

## 7. Critical UX & Android Mobile Pitfalls to Avoid

QA & Frontend teams must explicitly guard against the following issues on **360px, 390px, and 412px Android Chrome viewports**:

1. **Horizontal Overflow (`overflow-x`) on 360px Viewports:**
   - *Cause:* Wide Size Guide tables, uncontained flex/grid items lacking `min-width: 0`, long unbroken URLs/SKUs, or fixed pixel widths (`w-[400px]`).
   - *Fix:* Enforce `box-sizing: border-box`, wrap tables in `overflow-x-auto` containers, and verify `document.documentElement.scrollWidth <= window.innerWidth` at `360px`.
2. **`100vh` Clipping Under Android Chrome Address & Navigation Bars:**
   - *Cause:* Using `100vh` for full-screen heroes, mobile nav drawers, or sticky checkout containers hides bottom CTAs behind Android Chrome's dynamic chrome or gesture bar.
   - *Fix:* Use `min-height: 100dvh` (with `100vh` fallback) and `pb-[env(safe-area-inset-bottom)]` on bottom-pinned bars.
3. **Sub-44px Touch Targets on Swatches, Size Pills & Close Icons:**
   - *Cause:* Tiny color dots (`16px`) or cramped size pills causing frequent mis-taps on Android screens.
   - *Fix:* Maintain at least `44×44px` (Android `48dp` recommended) interactive hit areas with adequate spacing (`gap-2` / `8px+`).
4. **Sticky Add-to-Cart "Floating Trap" & Keyboard Occlusion:**
   - *Cause:* A sticky bottom bar that triggers "Please select a size" without letting the user pick the size inline, OR a fixed bottom CTA that floats over form inputs when the Android soft keyboard opens.
   - *Fix:* Include an inline size indicator/selector inside any sticky ATC bar, and keep checkout submit buttons in normal document flow or hidden/re-anchored cleanly when inputs are focused.
5. **Broken Mobile Keyboard & Autofill Attributes on Forms:**
   - *Cause:* Generic `<input type="text">` for Sri Lankan mobile numbers (`07X XXX XXXX`) or postal codes.
   - *Fix:* Use `type="tel" inputmode="tel" autocomplete="tel"`, `type="email" inputmode="email"`, and `inputmode="numeric"` for quantities/postal codes. Always render visible `<label>` elements *above* inputs (never placeholder-only).
6. **Filter Drawer Disorientation ("Zero-Context Grid"):**
   - *Cause:* Hiding active filters inside a collapsed drawer on mobile so users think the catalog is broken when only 3 items appear.
   - *Fix:* Render active filter chips directly above the product grid with 1-tap removal.
7. **Heavy Uncompressed Imagery on Sri Lankan Mobile Data:**
   - *Cause:* Multi-megabyte hero PNGs/JPEGs causing slow LCP on 4G connections and layout jumps while loading.
   - *Fix:* Serve WebP/AVIF, explicit `aspect-ratio` / `width` & `height` attributes, `loading="eager"` only for above-the-fold hero, and `loading="lazy"` for catalog cards below the fold.
8. **Modal / Drawer Background Scroll Bleed:**
   - *Cause:* Scrolling a mobile filter drawer, cart drawer, or size guide modal scrolls the underlying body page on Android Chrome.
   - *Fix:* Lock body scroll cleanly when drawers/modals are open and apply `overscroll-behavior: contain`.
