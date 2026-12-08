# QA Test Plan & Android Mobile Acceptance Checklist — Ceylon Tee Co.

- **Project:** Ceylon Tee Co. (Working Placeholder Brand — `H:\web developments\tshrits`)
- **Phase:** Phase 3 Prep — QA Preparation
- **Author:** QA Tester
- **Date:** 2026-12-07
- **Target Execution Output (Phase 4):** `docs/06-qa-report.md`
- **Upstream Specifications Audited:**
  - `docs/PROJECT_PLAN.md`
  - `docs/00-devops-plan.md`
  - `docs/01-research.md`
  - `docs/02-ui-ux-spec.md`
  - `docs/03-copy-content.json`
  - `docs/04-seo-spec.md`

---

## 1. Test Scope, Canonical Routes & Release Gate

### 1.1 Canonical Routes & Overlays Under Test

| Surface | Route / Trigger | Indexable | Primary Verification Focus |
| :--- | :--- | :--- | :--- |
| **Home** | `/` | Yes | 8-section order, Hero `100dvh` framing, 2×2 category grid, Bestsellers swatches, Infinite Design footer |
| **Shop All** | `/shop` | Yes | Multi-facet filters, Applied Filter Chips, sort, 2-col (`360px`–`412px`) / 4-col (`1280px`) grid |
| **Category Collections** | `/shop/[category]` (`/oversized`, `/graphic`, `/essentials`) | Yes | Pre-filtered collection state, clean canonical URL, breadcrumb, bottom SEO copy |
| **Product Detail (PDP)** | `/products/[slug]` | Yes | Gallery carousel, color swatches, `XS–XXL` pills, OOS strikethrough, Size Guide modal, Sticky ATC |
| **Custom & Bulk Orders** | `/custom-orders` | Yes | Print method matrix, 4-step LKR estimator, MOQ rules, artwork upload, quote ID & WhatsApp summary |
| **Size Guide** | `/size-guide` (+ Global Modal) | Yes (page) | `cm` / `in` toggle, Oversized vs. Regular tables, contained table scroll at `360px` |
| **About & Quality** | `/about` | Yes | `180–240 GSM` comparison matrix, care & craftsmanship content |
| **Contact & FAQ** | `/contact` | Yes | Direct WhatsApp `074 113 4881`, inquiry form, delivery/COD/no-open-box/exchange FAQ accordion |
| **Checkout** | `/checkout` | `noindex, nofollow` | `07X` phone validation, district shipping fee, COD / Bank Transfer / PayHere-ready, soft-keyboard safety |
| **Global Overlays** | `CartDrawer`, `QuickViewSheet`, `FilterDrawer`, `MobileNavDrawer`, `SizeGuideModal` | N/A | `overscroll-behavior: contain`, body scroll lock, `100dvh` clearance, `Escape` / backdrop / focus return |
| **SEO Endpoints** | `/robots.txt`, `/sitemap.xml` | System | HTTP `200 OK`, valid syntax, exclusions, dynamic `SITE_URL` |

### 1.2 Severity Definitions & Release Gate

- **P0 — Blocker (Ship Stop):** Horizontal overflow (`scrollWidth > innerWidth`) on `360px`/`390px`/`412px`, broken checkout/cart/WhatsApp URL, unhandled console/runtime error, `500` API error, clipped CTA behind `100vh`/soft keyboard, missing Infinite Design link, invalid `robots.txt`/`sitemap.xml`.
- **P1 — Critical (Ship Stop):** Tap targets `< 44×44px` on swatches/sizes/close icons, modal background scroll bleed, missing `07X` validation, broken filter/swatch state, multiple `<h1>` tags or broken JSON-LD.
- **P2 — Major (Fix Before Launch unless PM waives):** Minor copy mismatch, missing `aria-live` announcement, suboptimal CLS (`> 0.1`), non-blocking UI polish.
- **P3 — Minor:** Cosmetic spacing tweaks (`<= 4px`) with no overflow or contrast loss.

**Release Gate:** `0` P0 Blockers, `0` P1 Criticals, `npm run lint` + `typecheck` + `npm run build` green, and `100%` pass across `360×800`, `390×844`, and `412×915` Android Chrome viewports.

---

## 2. Cross-Spec Alignment Watches (Verify During Phase 4)

The following minor variances exist across upstream Phase 1–2 docs. QA must verify that Frontend Dev and Backend Dev implement **one consistent value** across UI, calculations, copy, and JSON-LD:

| Item | Variance Across Upstream Docs | Expected QA Verification Rule |
| :--- | :--- | :--- |
| **PDP Route Path** | `PROJECT_PLAN.md` & `04-seo-spec.md` mandate `/products/[slug]`; `02-ui-ux-spec.md` mentions `/shop/[slug]`. | Verify `/products/[slug]` works cleanly without colliding with `/shop/[category]`, and all product cards/links resolve with `200 OK` (no `404`). |
| **FAQ Route Links** | `PROJECT_PLAN.md`, `02-ui-ux-spec.md`, `04-seo-spec.md` place FAQ on `/contact`; `03-copy-content.json` links `/faq`. | Verify header/footer FAQ links resolve to a live `200 OK` page (`/contact#faq` or `/faq` redirect/alias) with zero `404` links. |
| **Collection Filter URLs** | `03-copy-content.json` links `/shop?fit=oversized`; `04-seo-spec.md` specifies `/shop/oversized` (and `301` or canonical from `?fit=oversized`). | Verify clicking category cards/header links lands on working filtered/collection views with correct `<link rel="canonical">`. |
| **Outstation Delivery Fee** | `02-ui-ux-spec.md` mentions `Rs. 400`; `03-copy-content.json` specifies `Rs. 450` (Colombo `Rs. 350`). | Verify Cart Drawer note, Checkout shipping calculator, FAQ answer, and `Product` JSON-LD `shippingDetails` display matching LKR amounts. |
| **Artwork Max Upload Size** | `02-ui-ux-spec.md` states `25 MB`; `03-copy-content.json` states `15 MB`. | Verify frontend file-size validation, helper text, and backend upload limit enforce the exact same MB cap cleanly. |
| **DTF Minimum Order Qty** | `01-research.md` & `04-seo-spec.md` state `1+`; `03-copy-content.json` states `From 10 pcs (1+ sample option)`. | Verify estimator MOQ floor & error/helper message align cleanly with the printed table/FAQ copy. |

---

## 3. Functional Test Matrix

### 3.1 Home (`/`)

| ID | Test Case | Steps & Preconditions | Expected Result | Pass Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **FN-HOME-01** | **8-Section Sequence & Copy** | Load `/` on mobile (`360px`) & desktop (`1280px`). | Renders in order: (1) Announcement Bar + Sticky Header, (2) Hero Banner, (3) Shop by Fit/Category Grid, (4) Bestsellers Grid, (5) Fabric & Print Quality Strip, (6) Custom & Bulk Dark Spotlight, (7) Trust/Delivery & Reviews, (8) Footer. | All 8 sections present; LKR prices formatted cleanly (`Rs. 3,450`, no `.00`). |
| **FN-HOME-02** | **Hero Dual CTAs & `100dvh` Framing** | Inspect Hero above the fold at `360×800` & `1280×800`. | Eyebrow, single `<h1>`, LKR starting price cue, `Shop Collection` primary CTA (`>= 48px` height), and `Custom & Bulk Orders` secondary CTA (`>= 44px` height) are visible and clickable. | Both CTAs navigate to `/shop` and `/custom-orders` (`200 OK`). |
| **FN-HOME-03** | **Category Gateway Cards** | Click each of the 4 category cards (`Oversized`, `Graphic`, `Essentials`, `Custom & Bulk`). | Grid is `2×2` on mobile (`360px`–`412px`) and `4-col` on desktop (`1280px`). Each card links to its matching collection or `/custom-orders`. | Zero dead links; filtered catalog matches category. |
| **FN-HOME-04** | **Bestsellers Swatch & Quick View** | Tap a color swatch on a Bestseller card, then tap Quick View / card link. | Card thumbnail swaps immediately to the selected colorway; tapping Quick View opens Quick View sheet/modal; tapping title/image opens PDP. | Image swaps with zero layout jump (`4:5` ratio preserved). |
| **FN-HOME-05** | **Header Navigation & Search** | Test hamburger drawer on `< 1024px`, desktop nav links, and search input/toggle. | Mobile drawer opens full-height (`100dvh`), contains primary links + `Size Guide` + WhatsApp CTA (`0741134881`); search filters or navigates cleanly. | Cart badge updates live across routes. |

### 3.2 Shop / Catalog (`/shop` & `/shop/[category]`)

| ID | Test Case | Steps & Preconditions | Expected Result | Pass Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **FN-SHOP-01** | **Multi-Facet Filtering** | On `/shop`, apply `Fit: Oversized` + `Size: L` + `Color` + `Price Range`. (Mobile: inside Filter Drawer -> Apply; Desktop: left sidebar). | Product grid updates to intersection of active filters; live match counts update accurately; URL query reflects state (or collection route). | Matching SKUs only; zero stale results. |
| **FN-SHOP-02** | **Applied Filter Chips Bar** | With `>= 2` filters active on mobile (`360px`) & desktop, inspect area above grid. | Horizontally scrollable (mobile) / wrapping (desktop) Applied Filter Chips render **directly above the product grid** even when Filter Drawer is closed. | Tapping `×` on a chip removes only that filter; `Clear All` resets all filters. |
| **FN-SHOP-03** | **Sort Options** | Switch sort between `Featured`, `Price: Low to High`, `Price: High to Low`, `Newest Drops`. | Grid re-orders accurately (`Rs. 1,950` Everyday Crew Neck first on Low-to-High; `Rs. 5,250` 3-Pack Bundle first on High-to-Low). | Sort persists alongside active filters. |
| **FN-SHOP-04** | **Empty Filter State** | Combine incompatible filters (e.g., `180 GSM` / `Essentials` + `Oversized` if 0 match, or extreme price filter). | Renders helpful empty state (`No tees match those filters`) with a working `Reset Filters` button. | One tap restores full catalog. |
| **FN-SHOP-05** | **Category Routes** | Visit `/shop/oversized`, `/shop/graphic`, `/shop/essentials` directly & via refresh. | Each route returns `200 OK` (not `404`), displays matching category H1, products, and active state. | Direct URL reload works cleanly. |

### 3.3 Product Detail Page (`/products/[slug]`) & Quick View

| ID | Test Case | Steps & Preconditions | Expected Result | Pass Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **FN-PDP-01** | **Gallery & Color Swatches** | Open `/products/colombo-heavyweight-oversized-tee`. Tap each color swatch (`Jet Black`, `Bone Cream`, `Washed Slate`, `Olive Moss`) & swipe gallery. | Selected color label updates (`Color: Bone Cream`), active ring moves cleanly, primary gallery switches to matching colorway. White/light swatches remain visible (`1px` inner border). | Swatch hit area `>= 44×44px` on mobile. |
| **FN-PDP-02** | **`XS–XXL` Size Selection & OOS** | Inspect `XS`, `S`, `M`, `L`, `XL`, `XXL` pills. Test an out-of-stock variant if configured in catalog. | All 6 sizes render in order (`XS`–`XXL`), `min-height: 44px`. OOS sizes remain visible with diagonal strikethrough & `aria-disabled="true"` and cannot be selected or added to cart. | Unselected submit triggers inline error `"Select a size to continue"` without navigating. |
| **FN-PDP-03** | **Sticky Mobile Add-to-Cart Anti-Trap** | On `360×800`, scroll past the inline `Add to Cart` button on PDP. | Sticky bottom bar appears **only** after inline ATC leaves viewport; shows selected size pill (or `Pick Size` prompt/selector) + `Add to Cart` + price, never trapping user in an error loop. | Clicking `Add to Cart` with size selected opens Cart Drawer or shows toast + increments badge. |
| **FN-PDP-04** | **Quick View Modal / Bottom Sheet** | From `/shop`, tap Quick View / `Select Size` on a product card. | Mobile renders bottom sheet (`max-height: 88dvh`, `overscroll-behavior: contain`); Desktop renders centered modal. Allows color swatch toggle, `XS–XXL` size pick, `Size Guide` open, and `Add to Cart`. | Adding from Quick View closes sheet and updates Cart Drawer accurately. |
| **FN-PDP-05** | **GSM Specs & Accordions** | Expand *Fabric & GSM Specs*, *Fit & Model Info*, and *Delivery & Returns* accordions. | Shows accurate GSM (`180`–`240 GSM`), model wear note, Colombo/Outstation ETA, and courier no-open-box + 7-day exchange policy. | Smooth expand/collapse with accessible `aria-expanded`. |

### 3.4 Size Guide (`/size-guide` & Modal/Sheet)

| ID | Test Case | Steps & Preconditions | Expected Result | Pass Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **FN-SIZE-01** | **`cm` / `in` Unit Toggle** | Open Size Guide modal from PDP/Quick View AND visit `/size-guide`. Toggle between `cm` and `in`. | All numeric cells (`Chest Width`, `Body Length`, `Shoulder Width`) convert accurately for both **Oversized & Boxy** (`XS` 53/68/50 cm <-> 20.9/26.8/19.7 in) and **Regular** (`XS` 47/65/42 cm <-> 18.5/25.6/16.5 in). | Tabular numbers align cleanly; zero layout shift on toggle. |
| **FN-SIZE-02** | **Flat-Lay Guidance & Table Scroll** | Inspect Size Guide at `360×800`. | Flat-lay measurement tip visible; table scrolls horizontally **only inside its `overflow-x-auto` wrapper** with sticky `Size` column (`XS–XXL`), keeping page `scrollWidth <= 360`. | Zero page-level horizontal scroll. |
| **FN-SIZE-03** | **Layered Modal Behavior** | Open Size Guide from inside Quick View, then close Size Guide. | Size Guide stacks above Quick View (`z-60`+), closes cleanly via `×` / `Escape` / backdrop, and returns focus to the trigger without accidentally closing Quick View or losing selected color. | Clean z-index & focus restoration. |

### 3.5 Slide-Over Cart Drawer & `Rs. 7,500` Free Delivery Bar

| ID | Test Case | Steps & Preconditions | Expected Result | Pass Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **FN-CART-01** | **Empty State & Persistence** | Open Cart Drawer with 0 items; add 1 item (`Rs. 1,950`), refresh page, reopen drawer. | Empty state hides progress bar and shows `Browse Tees` CTA. After adding item + reload (`localStorage`/session), line item, color, size, and qty persist. | Accurate SKU, color, size (`Black · L`), and LKR subtotal. |
| **FN-CART-02** | **Free Delivery Progress Bar (`Rs. 7,500`)** | 1. Add 1× `Everyday Crew Neck` (`Rs. 1,950`).<br>2. Increment qty to 3 (`Rs. 5,850`).<br>3. Increment qty to 4 (`Rs. 7,800`). | 1. Shows `Add Rs. 5,550 more for FREE islandwide delivery` (`26%` fill).<br>2. Shows `Add Rs. 1,650 more...` (`78%` fill).<br>3. Unlocks `Free Islandwide Delivery Unlocked!` (`100%` green fill `#157347`). | `aria-live="polite"` wraps progress text; decrements below `7,500` re-lock free delivery. |
| **FN-CART-03** | **Line Item Merging & Removal** | Add same product + same color + same size twice; add same product in a different size; decrement qty to `0` or tap `Remove`. | Same variant merges (qty `1 -> 2`); different size creates separate line item; `Remove` deletes item immediately and recalculates subtotal & delivery bar. | All stepper buttons (`-`, `+`, `Remove`, Close `×`) have `>= 44×44px` hit area. |

### 3.6 Checkout (`/checkout`) & Sri Lanka Payment Flows

| ID | Test Case | Steps & Preconditions | Expected Result | Pass Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **FN-CHK-01** | **`07X` Phone Validation** | Test invalid inputs (`0112345678`, `12345`, `074113488`, `abc`, `+14155551234`) and valid Sri Lanka inputs (`0741134881`, `077 123 4567`, `+94741134881` if normalized). | Rejects non-`07X` / wrong-length numbers with clear inline error above/below field (`#B42318`); accepts valid 10-digit `07X` numbers. | Input uses `type="tel" inputmode="tel" autocomplete="tel"`. |
| **FN-CHK-02** | **District Shipping Fee Calculation** | With subtotal `< Rs. 7,500` (e.g., `Rs. 3,450`), switch District between `Colombo` and `Kandy` / `Galle`. Then repeat with subtotal `>= Rs. 7,500`. | Colombo applies `Rs. 350`; Outstation applies configured outstation fee (`Rs. 400` or `Rs. 450` per unified spec); subtotal `>= Rs. 7,500` sets shipping to `FREE (Rs. 0)`. | Order total updates live before submission. |
| **FN-CHK-03** | **Cash on Delivery (COD)** | Select `Cash on Delivery (COD)` (default), fill valid fields, submit `Place Order`. | Confirmation screen renders unique Order Reference ID (`#...`), item summary, LKR total, and WhatsApp/SMS confirmation notice to the entered `07X` number. | Cart clears (or resets cleanly) after confirmed order. |
| **FN-CHK-04** | **Direct Bank Transfer** | Select `Direct Bank Transfer`, inspect inline bank card, copy account number, submit order. | Displays Bank Name, Branch, Account Name, Account No., Copy action, Order ID reference instruction, and working **`Send Transfer Slip on WhatsApp`** (`wa.me/94741134881`) link pre-filled with Order ID. | Placeholder bank notice clearly visible for pre-launch review if placeholders are active. |
| **FN-CHK-05** | **PayHere-Ready Option** | Select `Card / LankaQR / Mobile Wallet (PayHere)`. | Clearly displays supported methods (Visa/Mastercard/AMEX/FriMi/Genie/Koko/Mintpay badge) and PayHere-ready state/notice; submitting or toggling never hits a dead button, uncaught JS error, or infinite spinner. | Graceful MVP handling documented. |
| **FN-CHK-06** | **Empty Cart Guard on `/checkout`** | Navigate directly to `/checkout` with an empty cart. | Displays friendly empty-bag notice with CTA back to `/shop` (does not allow submitting a Rs. 0 empty order). | Zero console errors. |

### 3.7 WhatsApp Quick Order URL Formatting (`94741134881`)

| ID | Test Case | Steps & Preconditions | Expected Result | Pass Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **FN-WA-01** | **Cart Drawer Quick Order URL** | Add 2 distinct items (e.g., `Colombo Heavyweight Oversized Tee` Jet Black `L` ×1 + `Everyday Crew Neck` Pure White `M` ×2), click `Quick Order on WhatsApp`. | Opens `https://wa.me/94741134881?text=...` (no `+`, no leading `0`, no spaces in phone). Decoded `text` param contains product names/SKUs, sizes, colors, quantities, LKR subtotal, and delivery/free-shipping note. | Entire `text` parameter is properly `encodeURIComponent`-encoded (`%0A`, `%20`, `%26`, etc.); never breaks on `&` or `#`. |
| **FN-WA-02** | **Checkout WhatsApp Fallback URL** | Fill Name, `07X` phone, Address, City, District, Payment method on `/checkout`, click `Send Order via WhatsApp Instead`. | URL targets `94741134881` and includes items, subtotal, calculated Colombo/Outstation delivery fee, total LKR, customer name, phone, address, city, district, and selected payment method. | Valid URL length & encoding; `target="_blank" rel="noopener noreferrer"`. |
| **FN-WA-03** | **PDP Single-Item WhatsApp Inquiry** | On PDP, select color & size, click `Order via WhatsApp`. | URL targets `94741134881` with product name, SKU, selected size, selected color, and LKR price. | Blocks or prompts if size is unselected (or clearly labels inquiry). |
| **FN-WA-04** | **Custom Order & Footer/Contact Links** | Inspect WhatsApp links in Mobile Nav Drawer, `/custom-orders`, `/contact`, and `Footer`. | All `wa.me` links use `94741134881`; all `tel:` links use `+94741134881` or `0741134881`. | Zero stale placeholder numbers (e.g., `0770000000`). |

### 3.8 Custom & Bulk 4-Step Estimator & Quote Form (`/custom-orders`)

| ID | Test Case | Steps & Preconditions | Expected Result | Pass Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **FN-CUST-01** | **Step 1: Garment, Print Method & MOQ** | Toggle between `DTF`, `Screen Print`, and `Embroidery`. Try entering quantity `3` with `Embroidery` (MOQ 6+) and `10` with `Screen Print` (MOQ 20+). | MOQ floor is enforced or flagged inline with explanation; selecting `Screen Print` reveals spot color selector (`1`, `2`, `3`, `4+`). | Cannot submit invalid MOQ silently. |
| **FN-CUST-02** | **Step 2: Quantity Tier & Live LKR Band** | Click tier pills (`10`, `25`, `50`, `100`, `250+`) and type exact numeric quantity (`65`). | Live Estimate Summary updates unit LKR band, estimated total LKR range, and turnaround days immediately; numeric input uses `inputmode="numeric"`. | Numbers match bulk tier table consistency. |
| **FN-CUST-03** | **Step 3: Artwork Upload & Placements** | 1. Upload valid `.png` / `.svg` / `.pdf` (< limit).<br>2. Upload invalid file (`.exe` / `.txt` or oversized file).<br>3. Submit without file, first unchecked then with `"Need design help?"` checked. | 1. Displays filename + size + `Remove` button.<br>2. Rejects unsupported/oversized file with clear inline error.<br>3. Design-help checkbox allows submission without blocking on artwork file. Placement checkboxes work (`44px` tap target). | Zero crash on `FileReader` / FormData. |
| **FN-CUST-04** | **Step 4: Dual Quote Submission** | Fill Organization/Name, valid `07X` phone, target date (reject past dates or validate cleanly), notes. Test both `Request Official Quote` and `Send Quote Summary on WhatsApp`. | Official Quote returns confirmation with Quote Reference ID (`QT-XXXX`). WhatsApp button opens `wa.me/94741134881?text=...` with garment, GSM, method, qty, placements, target date, artwork status, and contact. | Mobile Collapsible Live Estimate Bar never obscures Step 4 inputs. |

### 3.9 About (`/about`) & Contact / FAQ (`/contact`)

| ID | Test Case | Steps & Preconditions | Expected Result | Pass Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **FN-INFO-01** | **About & GSM Comparison** | Visit `/about` on `360px` & `1280px`. | Displays `180 GSM`, `200–220 GSM`, `240 GSM` comparison cards/table cleanly with zero overflow at `360px`. | All internal CTAs (`/shop`, `/custom-orders`) work. |
| **FN-INFO-02** | **Contact Form & FAQ Accordion** | Visit `/contact`. Toggle all FAQ accordions (delivery, COD, no-open-box courier rule, 7-day exchange, GSM, MOQs). Submit contact form with invalid then valid `07X` phone. | Accordions expand/collapse smoothly (`aria-expanded`); contact form validates required fields + `07X` phone and shows confirmation message. | Direct WhatsApp (`0741134881`) CTA opens `wa.me/94741134881`. |

---

## 4. Strict Android Chrome Mobile Audit (`360px`, `390px`, `412px`)

Every check below must be executed at all three target Android Chrome widths (**`360×800`**, **`390×844`**, **`412×915`**) plus sanity checks at `768×1024` and `1280×800`.

### 4.1 Zero Horizontal Overflow Matrix

Run on **every route** (`/`, `/shop`, `/shop/oversized`, `/products/[slug]`, `/custom-orders`, `/size-guide`, `/about`, `/contact`, `/checkout`) AND in **every open overlay state** (`CartDrawer`, `MobileNavDrawer`, `FilterDrawer`, `QuickViewSheet`, `SizeGuideModal`, Checkout Bank Transfer expanded):

- [ ] `document.documentElement.scrollWidth <= window.innerWidth` is `true` at `360px`, `390px`, and `412px`.
- [ ] `2-column` product grid on Home & Shop (`360px`) maintains `16px` outer gutters and `12px` grid gap without card text, price badges, or swatch rows pushing columns wider than `50%`.
- [ ] Size Guide tables (`/size-guide` & modal) and Bulk Tier tables (`/custom-orders`) scroll horizontally **inside** their `overflow-x-auto` wrapper without widening the document body.
- [ ] Long unbroken strings (email addresses, bank account numbers, uploaded artwork filenames, SKU codes) wrap cleanly (`overflow-wrap: anywhere`).

### 4.2 Minimum `44×44px` Touch Targets

Verify `getBoundingClientRect()` dimensions (`width >= 44 && height >= 44`, allowing visual inner dots/pills centered inside a `>= 44×44px` button/anchor hit box) on:

- [ ] Header hamburger menu, search toggle, and Cart Drawer trigger (`44×44px`).
- [ ] Product Card color swatches (visual `24×24px` circle inside a `>= 44×44px` clickable `<button>`).
- [ ] Product Card Quick View trigger (`>= 44×44px`).
- [ ] PDP & Quick View `XS`–`XXL` size selector pills (`min-height: 44px`, `min-width: 44px`, `>= 8px` gap).
- [ ] Cart Drawer `[-]` / `[+]` quantity buttons, `Remove`, and Close (`×`) button (`>= 44×44px`).
- [ ] Applied Filter Chips (`×` dismiss button + `Clear All` control `>= 44px` tap height).
- [ ] Modal/Drawer Close (`×`) buttons (`MobileNavDrawer`, `FilterDrawer`, `QuickViewSheet`, `SizeGuideModal`).
- [ ] Checkout payment radio cards (`min-height: 56px`) and primary CTAs (`>= 48px` height).
- [ ] Footer links, WhatsApp `0741134881` link, and **Infinite Design** link (`min-height: 44px` tap area on mobile).

### 4.3 `100dvh` Hero & Drawer Clearance

- [ ] Inspect computed CSS for Hero banner, `MobileNavDrawer`, `FilterDrawer`, and `CartDrawer`: uses `100dvh` (`min-height: 100dvh` / `height: 100dvh` with `100vh` fallback), **never raw `100vh` alone**.
- [ ] With mobile Chrome address bar / bottom toolbar simulated (`360×660` short-height test in addition to `360×800`), bottom-pinned CTAs inside `CartDrawer` (`Proceed to Checkout`, `Quick Order on WhatsApp`), `FilterDrawer` (`Apply Filters`), and `MobileNavDrawer` (`Quick Order on WhatsApp`) remain fully visible and unobstructed with `padding-bottom: calc(16px + env(safe-area-inset-bottom))`.

### 4.4 Modal / Drawer `overscroll-behavior: contain` & Body Scroll Lock

Test on every overlay (`CartDrawer`, `MobileNavDrawer`, `FilterDrawer`, `QuickViewSheet`, `SizeGuideModal`):

- [ ] Opening an overlay locks background `<html>`/`<body>` scroll (`overflow: hidden` or fixed-body lock without resetting the user's current `window.scrollY` position on close).
- [ ] Scrollable body inside the drawer/modal has CSS `overscroll-behavior: contain` (pulling/scrolling past top or bottom of drawer content does not scroll the underlying page).
- [ ] Pressing `Escape`, tapping the dark backdrop scrim, or tapping `×` closes the overlay and returns keyboard focus to the trigger element.

### 4.5 Soft-Keyboard-Safe Checkout & Custom Order Controls

- [ ] On `/checkout` and `/custom-orders` (Step 4), primary submit buttons (`Place Order`, `Request Official Quote`, `Send Quote Summary on WhatsApp`) sit in **normal document flow** (never `position: fixed; bottom: 0` overlapping focused inputs when the Android soft keyboard shrinks viewport height to `~400px`).
- [ ] Focusing each input (`Full Name`, `07X` phone, `Email`, `Street Address`, `Notes`) scrolls cleanly below the `56px` sticky header (`scroll-margin-top >= 76px`).
- [ ] All form `<input>` / `<select>` / `<textarea>` elements use `font-size >= 16px` (prevents mobile browser zoom on focus) and render visible `<label>` elements above the field.
- [ ] Input types verified:
  - Phone (`07X`): `type="tel"` + `inputmode="tel"` + `autocomplete="tel"`
  - Email: `type="email"` + `inputmode="email"` + `autocomplete="email"`
  - Quantities / Postal codes: `inputmode="numeric"`

### 4.6 Runtime Health, Images & CLS Budget

- [ ] **Zero Console & Network Errors:** Zero `console.error`, zero `pageerror` exceptions, zero failed network requests (`status >= 400` or broken images `naturalWidth === 0`) across all routes and interactions.
- [ ] **Image Loading & CLS:** Above-the-fold Hero image & PDP primary slide #1 use `loading="eager"` / `fetchpriority="high"`; below-the-fold catalog cards use `loading="lazy"`; all product cards lock `aspect-ratio: 4 / 5` with explicit `width`/`height` (`CLS <= 0.1`).

---

## 5. SEO & Launch Readiness Checklist

### 5.1 On-Page Semantic HTML & Headings

- [ ] Every route has **strictly one `<h1>`** (`document.querySelectorAll('h1').length === 1`).
- [ ] Header brand logo (`Ceylon Tee Co.`) uses `<span>` or `<a>`, **never `<h1>`**.
- [ ] Heading levels progress sequentially (`H1 -> H2 -> H3`) with no skipped levels.
- [ ] Every page uses semantic landmarks: `<header>`, `<nav>`, `<main>`, `<footer>`, and `<nav aria-label="Breadcrumb">` on collection/PDP/content pages.
- [ ] All product and hero images have descriptive `alt` attributes; decorative icons use `aria-hidden="true"` or `alt=""`.

### 5.2 Meta Tags, Canonicals & Indexation Directives

- [ ] Unique `<title>` (`<= 65` chars target `50–60`) and `<meta name="description">` (`140–158` chars) on `/`, `/shop`, `/shop/[category]`, `/products/[slug]`, `/custom-orders`, `/size-guide`, `/about`, `/contact`.
- [ ] `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />` present.
- [ ] Self-referencing `<link rel="canonical">` (no trailing slash except root `/`) on indexable pages; filtered query states (`/shop?size=L&color=...`) canonicalize to clean `/shop` (or collection) with `<meta name="robots" content="noindex, follow" />`.
- [ ] Transactional routes (`/checkout`, `/cart` if present, `/order-confirmation` if present) output `<meta name="robots" content="noindex, nofollow" />`.
- [ ] Open Graph (`og:title`, `og:description`, `og:type`, `og:image`, `og:locale` = `en_LK`) and `twitter:card` (`summary_large_image`) present.

### 5.3 `robots.txt` & `sitemap.xml`

- [ ] `GET /robots.txt` returns HTTP `200`, `text/plain`, includes `Allow: /`, disallows `/api/`, `/cart`, `/checkout`, `/order-confirmation`, and filter query patterns (`/*?*sort=`, `/*?*color=`, `/*?*size=`, `/*?*minPrice=`, `/*?*maxPrice=`), and declares `Sitemap: <SITE_URL>/sitemap.xml`.
- [ ] `GET /sitemap.xml` returns HTTP `200`, valid XML (`<urlset>`), includes `/`, `/shop`, `/shop/oversized`, `/shop/graphic`, `/shop/essentials`, all active `/products/[slug]` URLs, `/custom-orders`, `/size-guide`, `/about`, `/contact`.
- [ ] `sitemap.xml` **excludes** `/cart`, `/checkout`, `/order-confirmation`, `/api/*`, and parameterized filter URLs; every listed URL returns HTTP `200 OK` (no `404` or redirect loops).

### 5.4 JSON-LD Structured Data

Validate every `<script type="application/ld+json">` block parses cleanly (`JSON.parse`) and matches visible page content:

- [ ] **Home (`/`):** `ClothingStore` + `Organization` schema with `@id`, `name`, `url`, `telephone` (`+94741134881`), `currenciesAccepted: "LKR"`, `addressCountry: "LK"`, and `areaServed` Sri Lanka.
- [ ] **Product Detail (`/products/[slug]`):** `Product` schema with `sku`, `image[]`, `brand`, `material`, and `Offer` using `priceCurrency: "LKR"`, numeric `price` matching visible LKR price, `InStock`/`OutOfStock` availability matching variant stock, `OfferShippingDetails` (`LK`, `LKR`), and `MerchantReturnPolicy` (`7` days, `LK`). **Verify NO fake `aggregateRating` or `review` fields exist unless real visible reviews are rendered.**
- [ ] **Breadcrumbs (`/shop/[category]`, `/products/[slug]`, content pages):** `BreadcrumbList` matches visible breadcrumb links.
- [ ] **FAQPage (`/contact` & `/custom-orders`):** Every `Question`/`acceptedAnswer` in `FAQPage` JSON-LD matches visibly rendered FAQ questions/answers on that exact page.

### 5.5 Infinite Design Footer Credit Verification

- [ ] Visible in global `<footer>` across every route.
- [ ] Exact link target: `<a href="https://infiniteweb.dev/" target="_blank" rel="noopener noreferrer">Infinite Design</a>` (exact trailing slash, `noopener noreferrer` security attributes, concise anchor text without keyword stuffing).
- [ ] Meets WCAG AA contrast (`>= 4.5:1`) against `#111214` dark footer background and `>= 44px` tap target height on `360px`–`412px` mobile.

---

## 6. Executable Phase 4 Audit Snippets (Browser / Playwright)

QA Tester will run the following automated DOM & viewport audit script across all routes and open overlay states during Phase 4 verification:

```javascript
// Run in Playwright page.evaluate() or Chrome DevTools at 360x800, 390x844, 412x915
(() => {
  const vw = window.innerWidth;
  const sw = document.documentElement.scrollWidth;
  const h1s = [...document.querySelectorAll('h1')];
  const brokenImgs = [...document.querySelectorAll('img')].filter(
    (img) => img.complete && img.naturalWidth === 0
  );

  // Check interactive targets >= 44x44px (visible elements inside main/header/footer/dialogs)
  const smallTargets = [...document.querySelectorAll('a, button, input, select, [role="button"]')]
    .filter((el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && (r.width < 44 || r.height < 44);
    })
    .map((el) => ({
      tag: el.tagName,
      text: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 40),
      w: Math.round(el.getBoundingClientRect().width),
      h: Math.round(el.getBoundingClientRect().height),
    }));

  // Check Infinite Design footer credit
  const creditLink = document.querySelector('footer a[href="https://infiniteweb.dev/"]');
  const jsonLd = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => {
    try { return { ok: true, type: JSON.parse(s.textContent)['@type'] }; }
    catch (e) { return { ok: false, error: e.message }; }
  });

  // Check WhatsApp links format (must use 94741134881, no unencoded spaces/newlines)
  const waLinks = [...document.querySelectorAll('a[href*="wa.me"]')].map((a) => ({
    href: a.href,
    validNumber: a.href.startsWith('https://wa.me/94741134881'),
  }));

  return {
    viewportWidth: vw,
    scrollWidth: sw,
    noHorizontalOverflow: sw <= vw,
    h1Count: h1s.length,
    brokenImagesCount: brokenImgs.length,
    smallTouchTargetsCount: smallTargets.length,
    smallTargets: smallTargets.slice(0, 20),
    infiniteDesignLinkValid: Boolean(
      creditLink &&
      creditLink.getAttribute('target') === '_blank' &&
      (creditLink.getAttribute('rel') || '').includes('noopener') &&
      (creditLink.getAttribute('rel') || '').includes('noreferrer')
    ),
    jsonLd,
    waLinks,
  };
})();
```

---

## 7. Phase 4 Execution Report Template (`docs/06-qa-report.md`)

When Frontend Dev & Backend Dev complete Phase 3 implementation, QA Tester will execute this plan and write `docs/06-qa-report.md` containing:
1. **Verdict (`PASS` / `FAIL`) & Summary Counts** (Routes tested, Functional pass/fail, Android `360px`/`390px`/`412px` pass/fail, SEO pass/fail).
2. **Build & Static Checks** (`npm run lint`, `npm run typecheck`, `npm run build` observed output).
3. **Viewport × Route Matrix Results** (`scrollWidth <= innerWidth`, `100dvh`, `overscroll-behavior: contain`, touch targets, console/network errors).
4. **Functional & Checkout/WhatsApp/Custom Estimator Verification** (observed payloads & edge cases).
5. **SEO, Schema & Infinite Design Footer Audit** (`robots.txt`, `sitemap.xml`, JSON-LD parse results, credit link attributes).
6. **Defect Log** (ID, Severity P0–P3, Route/Viewport, Repro Steps, Expected vs. Actual, Owner).
