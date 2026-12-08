# UI/UX Design System, Information Architecture & Android Responsive Specification — Ceylon Tee Co.

- **Project:** Ceylon Tee Co. (Working Placeholder Brand — `H:\web developments\tshrits`)
- **Phase:** Phase 2 — UI/UX Design & Architecture
- **Prepared By:** UI/UX Designer
- **Date:** 2026-12-07
- **Upstream Inputs:**
  - `docs/PROJECT_PLAN.md`
  - `docs/01-research.md` (Web Researcher Phase 1 Report)
- **Downstream Consumers:**
  - **Frontend Dev:** Page layouts, design tokens, component anatomy, interaction states, and responsive CSS rules
  - **Backend Dev:** Form/estimator data shapes, filter parameters, cart/checkout state contracts
  - **Copywriter:** Character budgets, slot locations, and microcopy constraints (`docs/03-copy-content.json`)
  - **QA Tester:** Android `360px` / `390px` / `412px` verification criteria (`docs/06-qa-report.md`)

> **Scope Boundary:** This document specifies information architecture, design tokens, wireframes, component behavior, and responsive constraints. Application code belongs to Phase 3 (Frontend/Backend Dev) and final brand/marketing copy belongs to Copywriter (`docs/03-copy-content.json`). Bracketed labels like `[Headline Slot]` indicate copy slots.

---

## 1. Information Architecture & Sitemap

### 1.1 Route & Overlay Map

| Route / Surface | Type | Primary Purpose | Key User Goals |
| :--- | :--- | :--- | :--- |
| `/` | Page | **Home** | Understand brand value (180–240 GSM combed cotton, LKR pricing), jump to collections, inspect bestsellers, discover Custom & Bulk printing |
| `/shop` | Page | **Shop / Catalog** | Filter by category, fit (`Regular`, `Oversized`, `Boxy`), size (`XS`–`XXL`), color, and LKR price; sort and compare SKUs |
| `/shop/[slug]` | Page | **Product Detail (PDP)** | Inspect multi-angle photos, toggle color swatches, review GSM/fabric specs, check flat-lay Size Guide, select size (`XS`–`XXL`), add to cart |
| `Quick View` | Bottom Sheet (Mobile) / Modal (Desktop) | **Quick View** | Preview colorway, check GSM tag, select `XS`–`XXL` size, and add to cart directly from catalog grids without full page load |
| `/custom-orders` | Page | **Custom & Bulk Orders** | Compare DTF vs. Screen Print vs. Embroidery, calculate live LKR unit price band via 4-step estimator, upload artwork, submit quote or send via WhatsApp |
| `/about` | Page | **About & Fabric Quality** | Verify Sri Lankan craftsmanship, 180–240 GSM fabric differences, breathability, pre-shrunk finish, and print durability |
| `/contact` | Page | **Contact & FAQ** | View Colombo/islandwide delivery timelines, 7-day exchange policy, courier no-open-box explanation, contact form, and WhatsApp (`0741134881`) direct link |
| `/checkout` | Page | **Checkout Flow** | Enter Sri Lanka delivery details (`07X` phone + district/city), choose payment (COD, Bank Transfer, PayHere-ready toggle) or switch to WhatsApp Quick Order |
| `Cart Drawer` | Global Slide-Over Drawer | **Persistent Cart** | Adjust quantities, track Free Delivery progress (`Rs. 7,500` threshold), view LKR subtotal, trigger Checkout or 1-tap WhatsApp Quick Order |
| `Size Guide` | Global Modal / Sheet | **Size Guide Modal** | Toggle `cm` / `in`, compare garment flat-lay width/length/shoulder across `XS`–`XXL` and fits, follow flat-lay measurement guide |
| `Filter Drawer` | Mobile Bottom/Left Sheet | **Mobile Catalog Filters** | Apply multi-facet filters on viewports `< 1024px` without crowding the 2-column grid |

### 1.2 Navigation Hierarchy

- **Top Utility Announcement Bar (32px height):** Single concise strip for islandwide delivery, COD & WhatsApp order availability. Dismissible or static; single line with ellipsis/wrap protection at `360px`.
- **Sticky Primary Header (`56px` mobile / `64px` desktop):**
  - **Mobile (`< 1024px`):** Left: Hamburger menu button (`44×44px`) | Center: Brand wordmark (`Ceylon Tee Co.`) | Right: Search toggle (`44×44px`) + Cart Drawer trigger (`44×44px`) with live item count badge.
  - **Desktop (`>= 1024px`):** Left: Brand wordmark | Center: 5 primary links (`Shop`, `Oversized`, `Essentials`, `Custom & Bulk`, `About & Quality`) + `Size Guide` modal trigger | Right: Search trigger + `Contact / FAQ` icon/link + Cart Drawer trigger with item count & LKR subtotal preview.
- **Mobile Navigation Drawer (`100dvh` height):**
  - Full-height left slide-over (`max-width: min(320px, 85vw)`), containing all primary categories, `Custom & Bulk Orders` highlighted card, `Size Guide` trigger, `Contact & FAQ`, and direct WhatsApp CTA (`0741134881`).

### 1.3 Core User Flows

```mermaid
flowchart LR
    Home["Home (/)"] -->|"Collection Tile"| Shop["Shop Catalog (/shop)"]
    Home -->|"Bestseller Tap"| QuickView["Quick View Sheet"]
    Home -->|"Custom CTA"| Custom["Custom & Bulk (/custom-orders)"]
    Shop -->|"Filter / Swatch"| Shop
    Shop -->|"Card Tap"| PDP["Product Detail (/shop/slug)"]
    Shop -->|"Quick Add Tap"| QuickView
    PDP -->|"Size Help"| SizeGuide["Size Guide Modal"]
    QuickView -->|"Size Help"| SizeGuide
    PDP -->|"Add to Cart"| Cart["Slide-Over Cart Drawer"]
    QuickView -->|"Add to Cart"| Cart
    Cart -->|"Standard Checkout"| Checkout["Checkout (/checkout)"]
    Cart -->|"1-Tap WhatsApp"| WA["WhatsApp Order (0741134881)"]
    Checkout -->|"COD / Bank / PayHere"| Confirm["Order Confirmation"]
    Custom -->|"4-Step Estimator"| QuoteConfirm["Quote Ref / WhatsApp Summary"]
```

---

## 2. Design System Tokens

### 2.1 Color Palette (Modern Streetwear & Cotton Apparel)

A high-contrast editorial foundation inspired by heavyweight combed cotton, charcoal ink, and subtle Ceylon terracotta/cinnamon warmth paired with crisp digital trust accents.

| Token Name | Hex Value | Role & Usage | Contrast Check |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#FAF9F6` | Primary page background (Warm Unbleached Cotton) | Base Light Surface |
| `--bg-surface` | `#FFFFFF` | Product cards, checkout panels, modals, inputs | Elevated Light Surface |
| `--bg-subtle` | `#F1EFEA` | Image placeholders (`4:5`), secondary strips, badge pills | Subtle Container |
| `--bg-ink` | `#111214` | Dark hero blocks, Custom/Bulk spotlight, footer, primary dark CTAs | Base Dark Surface |
| `--bg-ink-elevated` | `#1B1D21` | Footer cards, dark surface borders/tiles | Elevated Dark Surface |
| `--text-primary` | `#111214` | Headings, body copy, LKR prices on light surfaces | `18.1:1` on `#FAF9F6` (AAA) |
| `--text-secondary` | `#4E525A` | GSM tags, descriptions, form helper text, breadcrumbs | `7.3:1` on `#FFFFFF` (AAA) |
| `--text-muted` | `#666B75` | Captions, placeholders (never primary info), metadata | `5.1:1` on `#FFFFFF` (AA) |
| `--text-on-ink` | `#FAF9F6` | Primary text on `#111214` dark sections & primary buttons | `18.1:1` on `#111214` (AAA) |
| `--text-on-ink-muted` | `#B8BDC7` | Secondary text inside dark footer & dark banners | `9.2:1` on `#111214` (AAA) |
| `--accent-primary` | `#C8553D` | Streetwear highlight (Ceylon Terracotta) — limited to badges, active progress bar accents, discount highlights | `4.6:1` with `#FFFFFF` text (AA); `#FFFFFF` text >= 14px bold |
| `--accent-primary-hover` | `#A9422C` | Hover/pressed state for terracotta actions | `5.9:1` with `#FFFFFF` text (AA) |
| `--accent-whatsapp` | `#128C4A` | Dedicated WhatsApp Quick Order CTA & WhatsApp link accents (accessible dark emerald-green) | `4.54:1` with `#FFFFFF` text (AA) |
| `--accent-whatsapp-hover` | `#0E703B` | Hover/pressed state for WhatsApp CTA | `6.1:1` with `#FFFFFF` text (AA) |
| `--border-subtle` | `#E4E1DA` | Card hairlines, dividers, input default borders | `1.3:1` decorative |
| `--border-strong` | `#111214` | Selected size pill, active swatch ring, focused input border | `18.1:1` high-visibility focus/active |
| `--status-success` | `#157347` | In-stock indicator, Free Delivery unlocked, verified `07X` phone | `5.6:1` on `#FFFFFF` (AA) |
| `--status-warning` | `#9A5B00` | Low-stock alert (`Only 3 left`), MOQ notice | `5.1:1` on `#FFFFFF` (AA) |
| `--status-error` | `#B42318` | Invalid `07X` phone, missing required size, artwork upload error | `6.2:1` on `#FFFFFF` (AA) |
| `--focus-ring` | `#111214` (light) / `#FAF9F6` (dark) | `2px solid` outline with `2px` offset (`outline-offset: 2px`) | Guaranteed `>= 3:1` non-text contrast |

### 2.2 Typography System (Fluid `clamp()` Scale)

- **Font Stacks:**
  - `--font-display`: `'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif` (geometric streetwear weight `700`/`800`, tight tracking `-0.025em`)
  - `--font-sans`: `'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif` (high legibility at `14px`–`16px` on Android screens)
  - `--font-mono`: `'JetBrains Mono', ui-monospace, SFMono-Regular, monospace` (used strictly for order IDs, SKU codes, GSM badges, and tabular LKR/measurement alignment)

| Token | Fluid CSS `clamp()` Formula | Min (`360px`) | Max (`1280px+`) | Line Height | Weight | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `--text-hero` | `clamp(2rem, 1.35rem + 2.8vw, 3.75rem)` | `32px` | `60px` | `1.06` | `800` | Hero H1 display headline |
| `--text-h1` | `clamp(1.625rem, 1.25rem + 1.6vw, 2.625rem)` | `26px` | `42px` | `1.14` | `700` | Page H1 (PDP title, Custom Orders H1) |
| `--text-h2` | `clamp(1.375rem, 1.15rem + 1.0vw, 2rem)` | `22px` | `32px` | `1.2` | `700` | Section headings |
| `--text-h3` | `clamp(1.125rem, 1.05rem + 0.35vw, 1.375rem)` | `18px` | `22px` | `1.3` | `600` | Subsection, drawer title, card group |
| `--text-body-lg` | `clamp(1rem, 0.96rem + 0.2vw, 1.125rem)` | `16px` | `18px` | `1.55` | `400` | Lead copy, fabric storytelling |
| `--text-body` | `1rem` (fixed `16px` base) | `16px` | `16px` | `1.5` | `400` | Standard body & form inputs (prevents iOS/Android auto-zoom on focus) |
| `--text-sm` | `0.875rem` (`14px`) | `14px` | `14px` | `1.45` | `500` | Product card titles, filter labels, table cells |
| `--text-xs` | `0.75rem` (`12px`) | `12px` | `12px` | `1.35` | `600` | GSM micro-tags (`220 GSM`), stock badges, uppercase labels |

- **Numeric Formatting Rule:** Apply `font-variant-numeric: tabular-nums` to all LKR prices (`Rs. 3,250`), cart totals, quantity steppers, and Size Guide measurement tables. Never display `.00` decimals on retail LKR cards.

### 2.3 Spacing, Layout Grid & Container Tokens

| Token | Value | Purpose |
| :--- | :--- | :--- |
| `--space-1` .. `--space-16` | `4px` base unit (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64px`) | Strict 4px/8px rhythm |
| `--gutter-mobile` | `16px` (`360px`–`639px`) | Horizontal page padding; yields `328px` content width at `360px` |
| `--gutter-tablet` | `24px` (`640px`–`1023px`) | Tablet outer padding |
| `--gutter-desktop` | `32px` (`1024px+`) | Desktop outer padding inside `1280px` max container |
| `--container-max` | `1280px` | Max content width (`margin-inline: auto`) |
| `--grid-gap-mobile` | `12px` (`360px`–`639px`) | Gap between 2-column product cards (`158px` card width at `360px`) |
| `--grid-gap-desktop` | `24px` (`1024px+`) | Gap between 4-column product cards |
| `--touch-min` | `44px` | Minimum interactive target (`44×44px`; `48px` primary CTAs) |

### 2.4 Border Radius, Elevation & Z-Index Stack

- **Radius Tokens (Modern Streetwear Sharpness):**
  - `--radius-none`: `0px` (editorial full-bleed bands)
  - `--radius-sm`: `4px` (GSM badges, discount tags)
  - `--radius-md`: `8px` (product card image frame, form inputs, size pills, secondary buttons)
  - `--radius-lg`: `12px` (summary cards, checkout boxes, mobile bottom sheets top corners `16px`)
  - `--radius-full`: `9999px` (color swatch circles, applied filter chips, progress bar track)
- **Elevation Tokens:**
  - `--shadow-card-hover`: `0 8px 24px rgba(17, 18, 20, 0.08)` (desktop hover only)
  - `--shadow-sticky`: `0 -4px 16px rgba(17, 18, 20, 0.08)` (sticky PDP bar on mobile)
  - `--shadow-drawer`: `0 16px 48px rgba(17, 18, 20, 0.18)` (Cart Drawer, Quick View, Size Guide Modal)
- **Z-Index Layers:**
  - `z-10`: Card badges / quick-add overlay button
  - `z-20`: Sticky PDP bottom bar (when active)
  - `z-30`: Sticky Site Header (`56px`/`64px`) & Applied Filters sticky bar
  - `z-40`: Backdrop scrim (`rgba(17, 18, 20, 0.55)`)
  - `z-50`: Slide-Over Cart Drawer, Mobile Nav Drawer, Filter Drawer
  - `z-60`: Quick View Modal & Size Guide Modal (can open on top of Cart or PDP)
  - `z-70`: Toast notifications (e.g., "Added to Cart")

### 2.5 Motion & Reduced Motion

- Standard micro-interaction: `180ms cubic-bezier(0.2, 0.8, 0.2, 1)` (swatch ring, accordion expand, button press).
- Drawer / Sheet slide: `260ms cubic-bezier(0.16, 1, 0.3, 1)`.
- Respect `@media (prefers-reduced-motion: reduce)`: disable transform slides/parallax and reduce transitions to `0.01ms` opacity fades.

---

## 3. Page-by-Page Wireframes (Mobile `360px` & Desktop `1280px`)

### 3.1 Home (`/`)

**Section Order (8 Structured Blocks):**
1. **Announcement Bar + Sticky Header**
2. **Hero Banner (`min-height: min(82dvh, 560px)` on mobile; `min-height: 620px` on desktop):** Visual-first editorial tee photography, subtle gradient scrim for text contrast, GSM & LKR starting price cue, primary CTA (`[Shop Collection]`) + secondary CTA (`[Custom & Bulk Orders]`).
3. **Shop by Fit / Category Grid:** 2×2 grid on mobile (`360px`–`639px`), 4-column row on desktop (`Oversized Tees`, `Graphic Tees`, `Everyday Essentials`, `Custom & Bulk`).
4. **Bestsellers / Featured Drops Grid:** 2-column grid on mobile (4 or 6 items), 4-column grid on desktop, with interactive color swatches, `XS`–`XXL` availability cue, and Quick View trigger.
5. **Fabric & Print Quality Strip:** 4-pillar grid (`180–240 GSM Combed Cotton`, `Breathable for SL Climate`, `Screen Print / DTF / Embroidery`, `Pre-Shrunk & Colourfast`) — 2×2 on mobile, 4-col on desktop.
6. **Custom & Bulk Orders Spotlight (Dark Ink `#111214` Contrast Band):** Split layout highlighting low MOQs (1+ DTF, 6+ Embroidery, 20+ Screen Print), instant LKR estimator link, and WhatsApp bulk quote CTA.
7. **Trust, Delivery & Social Proof Strip:** Colombo (`1–2 working days`) vs. Outstation (`2–4 working days`), Cash on Delivery + 7-day exchange guarantee, verified customer review cards (horizontal scroll snap on mobile, 3-col on desktop).
8. **Global Footer:** Structured links, contact (`0741134881`), payment badges, and Infinite Design credit (`https://infiniteweb.dev/`).

```text
MOBILE (360px) HOME WIREFRAME              DESKTOP (1280px) HOME WIREFRAME
+-----------------------------------+      +-------------------------------------------------------+
| [Announcement: Islandwide COD...] |      | [Announcement: Islandwide Delivery · COD & WhatsApp]  |
+-----------------------------------+      +-------------------------------------------------------+
| [=]   CEYLON TEE CO.   [Q] [Cart] |      | CEYLON TEE CO.   Shop  Oversized  Custom  About  [Q][C]|
+-----------------------------------+      +-------------------------------------------------------+
| +-------------------------------+ |      | +-------------------------+ +-----------------------+ |
| | [HERO IMAGE 4:5 / Full-Bleed] | |      | | [Headline Slot]         | |                       | |
| | [GSM + Starting LKR Cue]      | |      | | [Subcopy Slot]          | |   [EDITORIAL HERO     | |
| | [Headline Slot]               | |      | | [Shop CTA] [Custom CTA] | |    PHOTOGRAPHY]       | |
| | [Shop Collection CTA (48px)]  | |      | | [Delivery/COD Microbar] | |                       | |
| | [Custom & Bulk CTA (44px)]    | |      | +-------------------------+ +-----------------------+ |
| +-------------------------------+ |      +-------------------------------------------------------+
| SHOP BY CATEGORY (2x2)            |      | SHOP BY CATEGORY (4-Col)                              |
| +-------------+   +-------------+ |      | +----------+ +----------+ +----------+ +----------+   |
| | Oversized   |   | Graphic     | |      | |Oversized | |Graphic   | |Essentials| |Custom    |   |
| +-------------+   +-------------+ |      | +----------+ +----------+ +----------+ +----------+   |
| +-------------+   +-------------+ |      +-------------------------------------------------------+
| | Essentials  |   | Custom/Bulk | |      | BESTSELLERS (4-Col Grid, 4:5 Cards + Swatches)        |
| +-------------+   +-------------+ |      | +----------+ +----------+ +----------+ +----------+   |
| BESTSELLERS (2-Col, 4:5 Cards)    |      | | [4:5 Img]| | [4:5 Img]| | [4:5 Img]| | [4:5 Img]|   |
| +-------------+   +-------------+ |      | | (o)(o)(o)| | (o)(o)   | | (o)(o)(o)| | (o)(o)   |   |
| | [4:5 Img]   |   | [4:5 Img]   | |      | | Title    | | Title    | | Title    | | Title    |   |
| | (o)(o)(o)   |   | (o)(o)      | |      | | Rs.3,250 | | Rs.2,850 | | Rs.2,400 | | Rs.3,500 |   |
| | Title       |   | Title       | |      | +----------+ +----------+ +----------+ +----------+   |
| | Rs. 3,250   |   | Rs. 2,850   | |      +-------------------------------------------------------+
| +-------------+   +-------------+ |      | FABRIC & PRINT QUALITY (4 Pillars)                    |
| [FABRIC QUALITY 2x2 GRID]         |      | [180-240 GSM] [Breathable] [DTF/Screen] [Pre-Shrunk]  |
| [CUSTOM & BULK DARK SPOTLIGHT]    |      +-------------------------------------------------------+
| [DELIVERY & REVIEWS SCROLL]       |      | CUSTOM & BULK SPOTLIGHT (Dark #111214 Split Banner)   |
| [GLOBAL FOOTER + INFINITE DESIGN] |      | [DELIVERY PROMISE + 3-COL REVIEWS]                    |
+-----------------------------------+      | [GLOBAL FOOTER + INFINITE DESIGN CREDIT]              |
                                           +-------------------------------------------------------+
```

---

### 3.2 Shop / Catalog (`/shop`)

- **Mobile (`360px`–`1023px`):**
  - Compact page header with item count (`24 Tees`).
  - **Sticky Filter & Sort Control Bar** (`48px` height): `[Filter (N)]` button (opens Filter Drawer) on left + `[Sort: Featured v]` native/accessible select on right.
  - **Applied Filters Chip Bar** immediately below (renders only when >= 1 filter is active; horizontally scrollable chips with `×` dismiss icon + `Clear All` action).
  - **2-Column Product Grid** (`12px` gap, `4:5` aspect ratio cards).
- **Desktop (`1024px+`):**
  - Left Sticky Filter Sidebar (`260px` fixed width) with accordion facets: **Category**, **Fit** (`Regular`, `Oversized`, `Boxy`), **Size** (`XS`–`XXL` multi-select pills), **Color** (swatch grid), and **Price Range (LKR)**. Each facet option displays live match count `(12)`.
  - Right Fluid Grid Area (`1fr`): Top bar with result count + **Applied Filters Chip Bar** + Sort dropdown, followed by **3-column (`1024px`–`1279px`) or 4-column (`1280px+`) Product Grid**.

```text
MOBILE SHOP (/shop)                        DESKTOP SHOP (/shop)
+-----------------------------------+      +---------------+---------------------------------------+
| Shop All Tees (24)                |      | FILTERS       | 24 Tees            [Sort: Featured v] |
+-----------------------------------+      | Category      | [Oversized x] [Size: L x] [Clear All] |
| [Filter (2)]   [Sort: Featured v] |      | Fit           +---------------------------------------+
| [Oversized x] [Size: L x] [Clear] |      | Size XS-XXL   | +--------+ +--------+ +--------+ +----+ |
+-----------------------------------+      | Color         | | [4:5]  | | [4:5]  | | [4:5]  | |[4:5| |
| +-------------+   +-------------+ |      | Price (LKR)   | | Swatch | | Swatch | | Swatch | |Swtc| |
| | [4:5]       |   | [4:5]       | |      |               | | Rs.3250| | Rs.2850| | Rs.2400| |3500| |
| | (o)(o)(o)   |   | (o)(o)      | |      |               | +--------+ +--------+ +--------+ +----+ |
| | Title       |   | Title       | |      |               |                                       |
| | Rs. 3,250   |   | Rs. 2,850   | |      |               |                                       |
| +-------------+   +-------------+ |      +---------------+---------------------------------------+
```

---

### 3.3 Product Detail Page (`/shop/[slug]`) & Quick View

- **Desktop PDP (`1024px+`):** 2-column split (`58%` left gallery stack / thumbnail strip + `42%` right sticky buy box).
- **Mobile PDP (`360px`–`1023px`):**
  1. **Swipeable `4:5` Image Carousel** with pagination dots (`1 / 4`) and fabric weight overlay badge (`220 GSM`).
  2. **Product Header:** Fit/Collection breadcrumb, H1 Title, LKR Price (`Rs. 3,250`) + optional BNPL info line (*"3 × Rs. 1,083 with Koko / Mintpay"* informational badge if enabled).
  3. **Color Swatch Selector:** Selected color label (`Color: Obsidian Black`) + `44×44px` hit-area swatches.
  4. **Size Selector (`XS`–`XXL`):** Label row (`Select Size`) + right-aligned **`Size Guide` button** (opens Size Guide Modal). 6 accessible pills (`min-height: 44px`). Out-of-stock sizes remain visible, disabled, and visually crossed out.
  5. **Primary Buy Actions:** Quantity stepper + Full-width **`Add to Cart`** button (`48px` height) + Secondary **`Order via WhatsApp`** outline button (`44px` height).
  6. **Trust & Delivery Micro-Cards:** Colombo (`1–2 Days · Rs. 350`) / Outstation (`2–4 Days · Rs. 400`), Free Delivery over `Rs. 7,500`, 7-day exchange note.
  7. **Accordion Specs:** *Fabric & GSM Specs*, *Fit & Model Info* (e.g., model height + worn size), *Delivery & Returns* (explicit no-open-box courier note).
  8. **Sticky Mobile Add-to-Cart Bar:** Appears *only* when the inline `Add to Cart` button scrolls above the viewport; displays **selected size indicator pill** (tap to jump/open quick size selector) + `Add to Cart` CTA so users are never caught in a "Select a size" floating trap.
- **Quick View Overlay:**
  - Mobile: Bottom sheet (`max-height: 88dvh`, rounded top `16px`, `overscroll-behavior: contain`) with `4:5` compact thumbnail + title + price, color swatches, `XS`–`XXL` pills, `Size Guide` link, and `Add to Cart`.
  - Desktop: Centered modal (`max-width: 760px`, 2-column image + selector).

---

### 3.4 Custom & Bulk Orders (`/custom-orders`)

Designed to bridge local WhatsApp speed with self-serve unit-price clarity:
1. **Page Hero & Print Method Matrix (3-Card Comparison):**
   - **DTF (Direct-to-Film):** MOQ `1+` | Full-color gradients/photos | Zero screen setup fee | Best for small batches & detailed art.
   - **Screen Print:** MOQ `20+` | `1–4` solid spot colors | Lowest unit price at scale | Best for events, clubs & brand merch.
   - **Embroidery:** MOQ `6+` | Stitched thread finish | Premium chest/sleeve logo | Best for polos, heavyweight tees & corporate uniforms.
2. **Interactive 4-Step Estimator & Quote Builder:**
   - **Desktop (`1024px+`):** Left (`62%`) 4-step interactive form/stepper | Right (`38%`) **Sticky Live Quote Summary Card** showing selected style, GSM, print method, quantity tier, estimated LKR/piece band, estimated total LKR, and turnaround window.
   - **Mobile (`360px`–`1023px`):** Single-column progressive 4-step stack with a compact **Collapsible Live Estimate Bar** anchored cleanly above the submit actions (never overlapping inputs when soft keyboard is open).

```text
CUSTOM & BULK 4-STEP ESTIMATOR (DESKTOP 1280px)
+-----------------------------------------+ +-----------------------------------+
| [1] Garment & Print Method              | | LIVE ESTIMATE SUMMARY             |
|   Style: [Oversized 220 GSM v]          | | Garment:   Oversized (220 GSM)    |
|   Method: ( ) DTF  (*) Screen  ( ) Emb  | | Print:     Screen Print (2-Color) |
| [2] Quantity Tier & Breakdown           | | Quantity:  50 pcs                 |
|   Tiers: [10] [25] [50*] [100] [250+]   | | Est. Unit: Rs. 1,450 - Rs. 1,650  |
|   Exact Qty: [ 50 ]  Colors: [ 2 ]      | | Turnaround: 5 - 7 Working Days    |
| [3] Artwork & Placement                 | |-----------------------------------|
|   [Dropzone: PNG / SVG / PDF / AI]      | | Note: Final quote confirmed after |
|   [ ] Need Design Help?                 | | artwork check before printing.    |
|   Placement: [x] Front [ ] Back [ ] Slv | +-----------------------------------+
| [4] Contact & Delivery Target           |
|   Name / Org | 07X Phone | Target Date  |
|   [Request Official Quote] [WhatsApp]   |
+-----------------------------------------+
```

---

### 3.5 Slide-Over Cart Drawer & Checkout Flow (`/checkout`)

- **Slide-Over Cart Drawer:**
  - Width: `100vw` (max `420px`) on mobile/desktop; height `100dvh` (`100vh` fallback) with `overscroll-behavior: contain`.
  - **Header:** `Your Cart (N)` + `44×44px` close button (`×`).
  - **Free Delivery Progress Bar:** Pinned directly under drawer header (`Rs. 7,500` threshold).
  - **Scrollable Line-Item List:** `64×80px` (`4:5`) thumbnail, title, color + size badge (`Black · L`), unit LKR price, `44×44px` hit-area `[- 1 +]` quantity stepper, and `Remove` button.
  - **Pinned Bottom Summary (`padding-bottom: env(safe-area-inset-bottom)`):** Subtotal (LKR), Estimated Shipping (`Rs. 350–400` or `FREE` once unlocked), Primary CTA **`Proceed to Checkout`**, and Secondary CTA **`Quick Order on WhatsApp`** (pre-fills full cart list to `0741134881`).
- **Checkout Flow (`/checkout`):**
  - **Mobile (`360px`–`1023px`):** Collapsible **`Order Summary (N items · Rs. X,XXX)`** accordion at the top -> Customer & Delivery Form -> Payment Method Selector -> Normal-flow Submit CTA (never `position: fixed` over inputs).
  - **Desktop (`1024px+`):** Left (`60%`) Customer, Delivery & Payment Form | Right (`40%`) Sticky Order Summary + WhatsApp Alternative Box.
  - **Form Fields & Payment Options:**
    - Full Name (`autocomplete="name"`), Mobile Number (`type="tel" inputmode="tel"`, `07X XXX XXXX` validation + WhatsApp COD confirmation notice), Email (optional/receipt, `type="email"`), Street Address (`autocomplete="street-address"`), District/Province Select (auto-calculates Colombo Rs. 350 vs. Outstation Rs. 400 or Free over Rs. 7,500), Order Notes.
    - **Payment Radio Cards (`min-height: 56px`):**
      1. **Cash on Delivery (COD)** — Default selected; explains SMS/WhatsApp order confirmation before dispatch.
      2. **Direct Bank Transfer** — Expands inline bank account card (Account Name, Bank, Branch, Account No., Copy button, Order Reference instruction, and *"Send Transfer Slip on WhatsApp"* flow on confirmation).
      3. **Online Card / Wallet (PayHere-Ready)** — Cleanly displays Visa/Mastercard/FriMi/Genie/Koko/Mintpay support badge; if merchant keys are inactive in MVP, clearly labeled as configurable/coming-soon toggle without dead/broken submit clicks.
    - **Alternative Fast Path:** Clear divider `"Or skip the form"` -> **`Complete Order via WhatsApp`** button.

---

### 3.6 About & Fabric Quality (`/about`) & Contact / FAQ (`/contact`)

- **About & Fabric Quality (`/about`):**
  - Hero summary of Ceylon Tee Co. manufacturing standards.
  - **GSM Comparison Matrix (3-Card / Horizontal-Scroll Table):** `180 GSM Everyday` vs. `220 GSM Heavyweight Streetwear` vs. `240 GSM Boxy Ultra-Heavy` (breathability, drape, ideal climate/use).
  - **Print Durability & Care Visual Guide:** Wash-safe DTF/Screen/Embroidery expectations.
- **Contact / FAQ (`/contact`):**
  - **2-Column Layout (Desktop) / Stacked (Mobile):**
    - Left: Direct Contact Cards (**WhatsApp `0741134881`** 1-tap launch, Email, Studio/Dispatch Hours, Colombo pickup/dispatch info) + Contact Inquiry Form.
    - Right: **Searchable / Categorized FAQ Accordion** covering: (1) Colombo vs. Outstation delivery times & rates, (2) **Courier No-Open-Box Rule & 7-Day Size Exchange**, (3) Custom/Bulk MOQs & turnaround, (4) Payment methods (COD, Bank Transfer, PayHere).

---

## 4. Detailed Component Specifications

### 4.1 `ProductCard` (Catalog & Home Bestsellers)

- **Container:** `min-width: 0` (prevents CSS grid blowout at `360px`), vertical flex column, `gap: 8px`.
- **Media Frame:** Strict `aspect-ratio: 4 / 5` (`width: 100%`, `overflow: hidden`, `border-radius: 8px`, `background: var(--bg-subtle)`).
  - Image uses `object-fit: cover; width: 100%; height: 100%`.
  - Top-left micro-badge (`New`, `Bestseller`, or `-15%`): max 1 badge per card (`11px` uppercase, `4px` radius).
  - Bottom-right Quick View icon/pill (`44×44px` hit target on mobile, subtle slide-up `+ Quick Add` bar on desktop hover).
- **Interactive Color Swatches:**
  - Row of up to **4 swatches** (+ `+N` text link if > 4 colors exist).
  - **Critical Mobile Touch Target:** Visible color circle is `24px × 24px` (with `1px solid rgba(0,0,0,0.15)` inner border so white swatches remain visible on `#FAF9F6`), centered inside a **`44px × 44px` `<button>` hit target** (`padding: 10px`, negative margin offset `-10px` horizontally if needed so visual alignment aligns with card left edge without shrinking the hit box).
  - Active swatch gets `2px solid var(--border-strong)` outer ring with `2px` white gap.
  - Tapping a swatch swaps the card's `4:5` product image immediately without navigating away.
- **Metadata Stack (Strict 3-Line Cap to Prevent Card Height Drift):**
  1. **GSM / Fit Tag:** `220 GSM · Oversized` (`12px`, `--text-secondary`, single line).
  2. **Product Title:** Max 2 lines (`-webkit-line-clamp: 2`, `14px`, `--text-primary`, `font-weight: 600`).
  3. **Price & Size Range Row:** `Rs. 3,250` (`15px`, `font-weight: 700`, `tabular-nums`, optional strikethrough compare-at price) + subtle `XS–XXL` availability cue on the right.

### 4.2 `SizePillSelector` (`XS`–`XXL`)

- **Options:** Fixed ordered array: `['XS', 'S', 'M', 'L', 'XL', 'XXL']`.
- **Layout:** CSS Grid `grid-template-columns: repeat(6, minmax(0, 1fr))` on desktop/wide modals, or `repeat(3, minmax(0, 1fr))` / `flex-wrap: wrap` with `gap: 8px` on `360px` mobile so every pill stays comfortable.
- **Dimensions:** `min-height: 44px`, `min-width: 44px`, `border-radius: 8px`, `14px` `font-weight: 600`.
- **States:**
  - **Default:** `#FFFFFF` bg, `1px solid #D1CEC7`, `#111214` text.
  - **Hover:** `border-color: #111214`.
  - **Selected:** `#111214` bg, `#FAF9F6` text, `2px solid #111214`.
  - **Out-of-Stock (Disabled):** `#F1EFEA` bg, `#8E939D` text, diagonal CSS strikethrough line across pill + `aria-disabled="true"` (never hide OOS sizes; visually cross out so buyers know the brand carries that size).
  - **Error State (submitted without selection):** Shake/highlight container with `1px solid var(--status-error)` and inline message `"Select a size to continue"`.

### 4.3 `AppliedFiltersBar` (Catalog Context Preservation)

- **Visibility:** Mounted directly above the product grid whenever `activeFilterCount > 0` (never hidden inside the closed mobile filter drawer).
- **Layout:** Flex row with `display: flex; align-items: center; gap: 8px; overflow-x: auto; scrollbar-width: none; padding-block: 4px;` on mobile (`360px`–`1023px`), wrapping cleanly on desktop.
- **Chip Anatomy:**
  - `min-height: 36px` visual pill inside `44px` vertical tap padding, `#111214` or `#F1EFEA` surface, `border-radius: 9999px`, `padding: 0 12px`, displaying `<Facet>: <Value>` (e.g., `Fit: Oversized`) + `×` icon (`aria-label="Remove Oversized fit filter"`).
  - Final item in row: Underlined text button **`Clear All`** (`min-height: 44px` touch height).

### 4.4 `FreeDeliveryProgressBar` (Inside Slide-Over Cart Drawer)

- **Threshold Constant:** `FREE_DELIVERY_THRESHOLD_LKR = 7500` (configurable via store config).
- **States:**
  - **Empty Cart (`subtotal === 0`):** Hidden; show `"Browse Bestsellers"` & `"Custom / Bulk Orders"` quick links.
  - **Below Threshold (`0 < subtotal < 7500`):**
    - Label: `Add Rs. {7500 - subtotal} more for FREE islandwide delivery` (bold LKR amount, `tabular-nums`).
    - Track: `8px` height, `border-radius: 9999px`, `#E4E1DA` track, `#C8553D` animated fill (`width: ${(subtotal / 7500) * 100}%`).
  - **Unlocked (`subtotal >= 7500`):**
    - Label: `Free Islandwide Delivery Unlocked` with `#157347` check icon.
    - Track: `100%` filled with `#157347` (`--status-success`).
- **Accessibility:** Wrap status text in `aria-live="polite"` so screen readers announce shipping tier updates when quantity changes.

### 4.5 `CustomBulkEstimator` (4-Step UX & Artwork Upload)

- **Step 1 — Garment & Print Method:**
  - Garment Style Cards (radio-card group): *Everyday Crew (180 GSM)*, *Heavyweight Oversized (220 GSM)*, *Boxy Drop-Shoulder (240 GSM)*, *Corporate Polo (220 GSM Piqué)*.
  - Print Method Cards: *DTF (MOQ 1+)*, *Screen Print (MOQ 20+)*, *Embroidery (MOQ 6+)*. Selecting a method automatically enforces its minimum quantity floor and displays an inline explanation if the user lowers quantity below MOQ.
  - Color Count Selector (shown only when *Screen Print* is active: `1`, `2`, `3`, `4+` spot colors).
- **Step 2 — Quantity Tier & Live LKR Price Band:**
  - Quick-select tier pills (`10`, `25`, `50`, `100`, `250+`) with `min-height: 44px` + numeric stepper/input (`inputmode="numeric"`).
  - Displays dynamic **Estimated Unit Price Band** (e.g., `Rs. 1,450 – Rs. 1,650 / piece`) and **Estimated Turnaround** (e.g., `5–7 working days`).
- **Step 3 — Artwork Upload & Print Placement:**
  - **File Dropzone (`min-height: 120px`):** Accepts `.png`, `.svg`, `.pdf`, `.ai`, `.eps` (max `25 MB` client-side validation notice). Shows file name, file size, and `Remove` button once selected.
  - **Fallback Option:** Checkbox `"I don't have print-ready artwork yet / Need design help"` (allows form submission without blocking on a vector file).
  - **Print Placement Checkboxes (`44px` height):** `Front Left Chest`, `Full Front`, `Full Back`, `Right/Left Sleeve`.
- **Step 4 — Contact, Delivery Date & Dual Submission:**
  - Inputs: Contact Name / Organization, Mobile/WhatsApp (`type="tel" inputmode="tel"`, `07X` validation), Target Delivery Date (`type="date"`), Notes (size breakdown hints like `10x M, 20x L, 20x XL`).
  - Dual CTAs:
    1. Primary: **`Request Official Quote`** (submits payload, renders confirmation state with generated Quote Reference ID `QT-XXXX`).
    2. Secondary: **`Send Details on WhatsApp`** (opens `wa.me/94741134881` pre-populated with garment, GSM, print method, quantity, placements, target date, and artwork filename note).

### 4.6 `SizeGuideModal` (`cm` / `in` Toggle)

- **Trigger Locations:** PDP right beside size selector, Quick View sheet, Header nav (`Size Guide` on desktop / inside drawer on mobile), Footer link.
- **Header:** Modal title (`Size Guide — {Fit Type}`) + **`cm` | `in` Segmented Pill Toggle** (`min-height: 40px` inside `44px` wrapper; default `in` or `cm` with instant cell conversion).
- **Flat-Lay Guidance Strip:** Simple line-art tee diagram or 3-callout key highlighting:
  - **A — Chest (Pit-to-Pit):** 1 inch below armhole
  - **B — Body Length:** High point of shoulder to bottom hem
  - **C — Shoulder Width:** Seam to seam
- **Responsive Table:** Wrapped in `<div class="overflow-x-auto max-w-full">` with sticky first column (`Size`: `XS`–`XXL`) so at `360px` the table scrolls cleanly inside its wrapper without causing page-level horizontal overflow. Include subtle right-edge fade cue on `< 480px`.

### 4.7 `SiteFooter` (Trust, Navigation & Infinite Design Credit)

- **Background:** `#111214` (`--bg-ink`) with `#FAF9F6` / `#B8BDC7` text.
- **Layout:**
  - Mobile (`360px`–`767px`): Single-column brand intro + collapsible/clean stacked link groups (`Shop`, `Custom Orders`, `Support & Policies`), contact block, payment badges, and bottom legal bar.
  - Desktop (`1024px+`): 4-column grid (`Brand & Contact 1.4fr`, `Shop 1fr`, `Custom & Bulk 1fr`, `Support & Policies 1fr`).
- **Required Sri Lanka & Credit Elements:**
  - Contact / WhatsApp: `0741134881` (clickable `tel:` and `wa.me/94741134881` links, `44px` touch height on mobile).
  - Payment / Trust Badges row: `Cash on Delivery`, `Bank Transfer`, `PayHere Ready`, `Koko / Mintpay` (visual pills, muted contrast).
  - **Bottom Legal & Design Credit Bar:**
    - Left: `© {Year} Ceylon Tee Co. All rights reserved.`
    - Right: `Designed & Developed by ` + `<a href="https://infiniteweb.dev/" target="_blank" rel="noopener noreferrer">Infinite Design</a>` (contrast `>= 4.5:1` on `#111214`, `min-height: 44px` tap area on mobile, subtle underline on hover/focus).

---

## 5. Strict Android Mobile Responsive Specification (`360px`, `390px`, `412px`)

Frontend Dev and QA Tester must treat every rule in this section as a **release-blocking requirement** on Android Chrome viewports.

### 5.1 Viewport Breakpoint & Geometry Matrix

| Viewport Width | Target Device Class | Outer Gutter | Grid Columns (Catalog) | Card Width (Approx.) | Header Height |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`360px`** | Compact Android (Samsung A-series / Redmi baseline) | `16px` (`328px` inner) | `2` (`12px` gap) | `~158px` | `56px` |
| **`390px`** | Standard Modern Android / Mobile | `16px` (`358px` inner) | `2` (`12px` gap) | `~173px` | `56px` |
| **`412px`** | Large Android (Pixel / Galaxy S-series) | `16px` (`380px` inner) | `2` (`14px` gap) | `~183px` | `56px` |
| **`768px`** | Tablet Portrait | `24px` (`720px` inner) | `3` (`16px` gap) | `~229px` | `64px` |
| **`1280px+`** | Desktop | `32px` (max `1280px`) | `4` (`24px` gap) | `~286px` | `64px` |

### 5.2 Zero Horizontal Overflow Contract

- **Root Guard:** Set `box-sizing: border-box` globally. Do **not** hide bugs with `body { overflow-x: hidden }` alone; fix overflowing elements at the source (`overflow-x: clip` may be used only as a defensive guard on hero/decorative wrappers).
- **Flex & Grid Blowout Prevention:** Every flex/grid item containing text, chips, or tables must declare `min-width: 0`.
- **Table Containment:** Size Guide tables, Bulk Tier Pricing tables, and Order Summary tables must live inside `overflow-x: auto; max-width: 100%; -webkit-overflow-scrolling: touch`.
- **Long String Safety:** Apply `overflow-wrap: anywhere` to email addresses, bank account reference strings, uploaded filenames, and SKU codes.
- **Automated QA Assertion:** At `360×800`, `390×844`, and `412×915`, `document.documentElement.scrollWidth <= window.innerWidth` must evaluate `true` on **every route and open drawer/modal state**.

### 5.3 `100dvh` & Safe-Area Viewport Rules

- **Never use raw `100vh`** for full-height heroes, Mobile Nav Drawers, Filter Drawers, or Cart Drawers—Android Chrome's dynamic top URL bar and bottom gesture bar clip `100vh` bottom CTAs.
- **Required CSS Pattern:**
  - `height: 100vh;` (legacy fallback) followed immediately by `height: 100dvh;` (or `min-height: 100vh; min-height: 100dvh;` for hero sections).
  - Bottom-pinned drawer footers (Cart Drawer checkout buttons, Mobile Filter "Apply Filters" bar, Sticky PDP bar) must include `padding-bottom: calc(16px + env(safe-area-inset-bottom))`.

### 5.4 Soft-Keyboard-Safe Checkout & Form Layout

- **No Fixed Floating Bars on Form Pages:** On `/checkout` and `/custom-orders` (Step 4), the primary submit button **must remain in normal document flow** below the payment selector/form. Never use `position: fixed; bottom: 0` on pages with text inputs, because the Android soft keyboard shrinks the viewport and causes fixed bars to cover focused inputs or block validation errors.
- **Sticky Header Clearance:** Set `scroll-margin-top: 76px` on all form inputs, fieldsets, and error summary banners so focusing or scrolling to an invalid field clears the `56px` sticky mobile header.
- **Mandatory Input Attributes:**
  - Phone (`07X`): `type="tel" inputmode="tel" autocomplete="tel" placeholder="07X XXX XXXX"`
  - Email: `type="email" inputmode="email" autocomplete="email"`
  - Quantities / Postal Code: `inputmode="numeric" pattern="[0-9]*"`
  - Every input must have a **visible `<label>` above the input** (`font-size: 14px`, `font-weight: 600`) and `font-size: 16px` inside the input to prevent mobile browser zoom on focus.

### 5.5 Modal & Drawer Scroll Containment (`overscroll-behavior: contain`)

- **Scroll-Chaining Prevention:** All scrollable overlay containers (`CartDrawer`, `MobileNavDrawer`, `FilterDrawer`, `QuickViewSheet`, `SizeGuideModal`) must apply:
  - `overscroll-behavior: contain;` on the scrollable body region.
  - Background body scroll lock while open (using `overflow: hidden` / scrollbar compensation on `<html>` or `<body>` without resetting scroll position).
  - `Escape` key support + visible `44×44px` close button (`×`) + backdrop tap-to-close + focus trap returning focus to the trigger element on close.

### 5.6 Sticky PDP Add-to-Cart Anti-Trap Rule

- Never display a sticky mobile "Add to Cart" bar that blindly throws an error when tapped without a size selected.
- **Required Behavior:** The sticky bar displays `[Size: M v]` (or `[Pick Size]` badge that smoothly opens/scrolls to the size pills or cycles inline) next to `[Add to Cart · Rs. 3,250]`.

### 5.7 Sri Lanka Mobile 4G Asset & CLS Budget

- **Format & Dimensions:** Serve WebP/AVIF; always declare explicit `width`, `height`, and `aspect-ratio: 4 / 5` on product thumbnails so image loading causes `0.00` Cumulative Layout Shift (`CLS < 0.05`).
- **Loading Priority:** `loading="eager"` and `fetchpriority="high"` **only** on the above-the-fold Hero image and primary PDP slide #1; `loading="lazy"` on all below-the-fold catalog cards and gallery thumbnails.

---

## 6. Downstream Handoff Summary

| Team Role | Immediate Actions Based on This Spec |
| :--- | :--- |
| **Copywriter** | Populate copy slots in `docs/03-copy-content.json` respecting 2-line max product titles, 1-line GSM tags (`220 GSM · Oversized`), 1-line announcement bar, COD/Bank Transfer helper text, and FAQ answers. |
| **SEO Specialist** | Map metadata/schema to `/`, `/shop`, `/shop/[slug]`, `/custom-orders`, `/about`, `/contact`, and verify Infinite Design credit link specs. |
| **Backend Dev** | Align catalog schema (`slug`, `gsm`, `fit`, `colors[]` with swatch hex + image URL, `sizes[]` stock map `XS`–`XXL`, `priceLkr`), Cart/Checkout payload (`COD` / `Bank Transfer` / `PayHere-ready`), and Custom/Bulk 4-step quote payload. |
| **Frontend Dev** | Implement CSS custom properties from Section 2, components from Section 4, and enforce every Android responsive rule in Section 5 (`360px`/`390px`/`412px`, `100dvh`, `overscroll-behavior: contain`, `44×44px` swatch hit targets). |
| **QA Tester** | Audit all routes and open modals at `360×800`, `390×844`, and `412×915` against Sections 5.1–5.7 (`scrollWidth <= innerWidth`, soft-keyboard clearance, swatch hit targets, and WhatsApp pre-filled link payload). |
