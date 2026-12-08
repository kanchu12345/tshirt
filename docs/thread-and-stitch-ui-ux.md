# Thread & Stitch — UI/UX & 100% Admin-Editable CMS Design Specification

- **Project:** Thread & Stitch (`H:\web developments\tshrits`)
- **Prepared By:** UI/UX Designer
- **Date:** 2026-12-07
- **Phase:** Phase 3A — Design System, Storefront Parity (`tshirt.lk`), CMS Field Mapping & `/admin` Dashboard Spec
- **Upstream References:**
  - `docs/thread-and-stitch-roadmap.md` (Phase 1 Roadmap)
  - `docs/tshirt-lk-research.md` (Phase 2 `tshirt.lk` Structural Audit & Business Bay Palette Extraction)
  - Current Workspace Files: `tailwind.config.ts`, `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/components/**`
- **Downstream Consumers:** Backend Dev (Phase 4 API & CMS Schema), Frontend Dev (Phase 5 Implementation), SEO Specialist (Phase 6), QA Tester (Phase 7)
- **Brand Location & Attribution:** Galwila Road, Homagama, Sri Lanka · `Design by Infinite Web Design` (`https://infiniteweb.dev/`)

> **Implementation Constraint:** Zero hardcoded storefront text or images. Every label, heading, paragraph, link, category, product, print tier, testimonial, FAQ, SEO field, and image slot defined in this specification MUST read from the CMS store (`CmsSnapshot`) and be editable, addable, reorderable, and deletable inside `/admin`.

---

## 1. Business Bay Color System & Design Tokens

All legacy **Ceylon Tee Co.** warm streetwear tokens (`#FAF9F6`, `#111214`, `#C8553D`, `#128C4A`, `#E4E1DA`) are retired and replaced with the **Business Bay** corporate navy, royal cobalt, sky blue, metallic silver, and crisp white/ice palette.

### 1.1 Master Color Token Matrix & WCAG AA Contrast Audit

| Token Name | Hex / Value | RGB Channels | Role & Surface Usage | WCAG AA Verified Pairings |
| :--- | :--- | :--- | :--- | :--- |
| **Midnight Navy** (`--bb-navy-deep`) | `#06142B` | `6 20 43` | Top utility bar, dark hero base, dark footer, primary headings on light | `#FFFFFF` text on `#06142B` (**18.1:1** AAA)<br>`#E2E8F0` text on `#06142B` (**14.7:1** AAA)<br>`#56B4F9` accent on `#06142B` (**7.8:1** AAA)<br>`#B8C2CC` muted on `#06142B` (**9.9:1** AAA) |
| **Brand Navy** (`--bb-navy`) | `#002048` | `0 32 72` | Trust pillar cards, Welcome/About overlapping card, dark split panels, Admin active nav | `#FFFFFF` text on `#002048` (**15.7:1** AAA)<br>`#E2E8F0` text on `#002048` (**12.8:1** AAA)<br>`#56B4F9` accent on `#002048` (**6.8:1** AA+) |
| **Royal Cobalt** (`--bb-cobalt`) | `#004A99` | `0 74 153` | Primary buttons, `GET A QUOTE` CTA, active nav underline, top borders, eyebrows on light | `#FFFFFF` text on `#004A99` (**8.7:1** AAA)<br>`#004A99` text on `#FFFFFF` (**8.7:1** AAA)<br>`#004A99` text on `#F4F7FA` (**8.1:1** AAA) |
| **Cobalt Hover** (`--bb-cobalt-hover`) | `#003875` | `0 56 117` | Hover/pressed state for primary Cobalt buttons | `#FFFFFF` text on `#003875` (**11.2:1** AAA) |
| **Sky Accent** (`--bb-sky`) | `#56B4F9` | `86 180 249` | Eyebrow pills on dark, dark-surface icons/links, focus ring, highlight borders (`border-l-4`) | `#56B4F9` text/icons on `#06142B` (**7.8:1**) & `#002048` (**6.8:1**)<br>*Rule: Never use `#56B4F9` for body text on white.* |
| **Metallic Silver** (`--bb-silver`) | `#B8C2CC` | `184 194 204` | Muted links on dark footer, dot-grid pattern, dark-mode divider borders (`rgba(184,194,204,0.24)`) | `#B8C2CC` on `#06142B` (**9.9:1** AAA)<br>`#B8C2CC` on `#002048` (**8.6:1** AAA) |
| **Ice Surface** (`--bb-ice`) | `#F4F7FA` | `244 247 250` | Alternating light section canvas, subtle icon chips, Admin workspace background | `#06142B` on `#F4F7FA` (**16.9:1** AAA)<br>`#334155` on `#F4F7FA` (**9.6:1** AAA) |
| **Pure White** (`--bb-white`) | `#FFFFFF` | `255 255 255` | Page canvas, sticky main header, product/plan cards, modal sheets | `#06142B` on `#FFFFFF` (**18.1:1** AAA)<br>`#334155` on `#FFFFFF` (**10.3:1** AAA)<br>`#526071` on `#FFFFFF` (**6.3:1** AA) |
| **Body Slate** (`--bb-text-body`) | `#334155` | `51 65 85` | Standard body paragraphs on `#FFFFFF` and `#F4F7FA` | **10.3:1** on `#FFFFFF` |
| **Muted Slate** (`--bb-text-muted`) | `#526071` | `82 96 113` | Secondary metadata, SKU/MOQ captions, placeholders on light | **6.3:1** on `#FFFFFF` (passes AA 4.5:1) |
| **On-Dark Body** (`--bb-text-on-dark`) | `#E2E8F0` | `226 232 240` | Paragraph copy inside `#06142B` and `#002048` containers | **14.7:1** on `#06142B` |
| **Hairline Light** (`--bb-border-light`) | `#DCE3EB` | `220 227 235` | Card borders, sticky header divider, table rules, form inputs | Subtle UI divider (`1px solid`) |
| **WhatsApp Green** (`--bb-whatsapp`) | `#25D366` | `37 211 102` | Floating WhatsApp FAB & dedicated WhatsApp action buttons (`hover: #1EBE57`) | *Accessibility Rule:* Use `#06142B` dark ink text on `#25D366` (**9.4:1** AAA) or darken to `#128C4A` when pairing with white text (**4.52:1** AA). For the WhatsApp FAB icon/white bubble, keep crisp SVG icon + dark text label or `#128C4A` hover/text chip. |
| **Status: Success / Warn / Error** | `#157347` / `#9A5B00` / `#B42318` | `21 115 71` / `154 91 0` / `180 35 24` | Stock badges, Admin toast confirmations, SL `07X` validation errors | All >= 5.1:1 on `#FFFFFF` |

---

### 1.2 Target `src/app/globals.css` Specification

Frontend Dev should replace `:root` and utility tokens in `src/app/globals.css` with the following exact Business Bay configuration (retaining existing semantic variable aliases so existing components migrate cleanly while adding Business Bay classes):

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  /* Business Bay Core Brand Palette */
  --bb-navy-deep: #06142B;
  --bb-navy: #002048;
  --bb-cobalt: #004A99;
  --bb-cobalt-hover: #003875;
  --bb-sky: #56B4F9;
  --bb-silver: #B8C2CC;
  --bb-ice: #F4F7FA;
  --bb-white: #FFFFFF;

  /* Semantic Surface & Text Aliases (Mapped to Tailwind utilities) */
  --bg-canvas: #FFFFFF;
  --bg-surface: #FFFFFF;
  --bg-subtle: #F4F7FA;
  --bg-ink: #06142B;
  --bg-ink-elevated: #002048;

  --text-primary: #06142B;
  --text-secondary: #334155;
  --text-muted: #526071;
  --text-on-ink: #FFFFFF;
  --text-on-ink-muted: #B8C2CC;
  --text-on-dark-body: #E2E8F0;

  --accent-primary: #004A99;
  --accent-primary-hover: #003875;
  --accent-sky: #56B4F9;
  --accent-whatsapp: #25D366;
  --accent-whatsapp-hover: #1EBE57;
  --accent-whatsapp-accessible: #128C4A;

  --border-subtle: #DCE3EB;
  --border-strong: #06142B;
  --border-dark: rgba(184, 194, 204, 0.24);

  --status-success: #157347;
  --status-warning: #9A5B00;
  --status-error: #B42318;

  /* RGB Channels for Tailwind Opacity Modifiers (e.g., bg-navy-deep/90, border-silver/25) */
  --rgb-navy-deep: 6 20 43;
  --rgb-navy: 0 32 72;
  --rgb-cobalt: 0 74 153;
  --rgb-cobalt-hover: 0 56 117;
  --rgb-sky: 86 180 249;
  --rgb-silver: 184 194 204;
  --rgb-ice: 244 247 250;

  --rgb-canvas: 255 255 255;
  --rgb-surface: 255 255 255;
  --rgb-subtle: 244 247 250;
  --rgb-ink: 6 20 43;
  --rgb-ink-elevated: 0 32 72;
  --rgb-text-primary: 6 20 43;
  --rgb-text-secondary: 51 65 85;
  --rgb-text-muted: 82 96 113;
  --rgb-text-on-ink: 255 255 255;
  --rgb-text-on-ink-muted: 184 194 204;
  --rgb-accent-primary: 0 74 153;
  --rgb-accent-primary-hover: 0 56 117;
  --rgb-accent-sky: 86 180 249;
  --rgb-accent-whatsapp: 37 211 102;
  --rgb-accent-whatsapp-hover: 30 190 87;
  --rgb-border-subtle: 220 227 235;
  --rgb-border-strong: 6 20 43;
  --rgb-status-success: 21 115 71;
  --rgb-status-warning: 154 91 0;
  --rgb-status-error: 180 35 24;

  /* Fluid clamp() Typography Scale (Business Bay) */
  --text-hero: clamp(2rem, 1.5rem + 2.2vw, 3.375rem);
  --text-h1: clamp(1.75rem, 1.35rem + 1.8vw, 2.75rem);
  --text-h2: clamp(1.625rem, 1.3rem + 1.4vw, 2.5rem);
  --text-h3: clamp(1.125rem, 1.05rem + 0.4vw, 1.375rem);
  --text-h4: clamp(1rem, 0.95rem + 0.25vw, 1.125rem);
  --text-eyebrow: 0.8125rem;
  --text-body-lg: clamp(1rem, 0.95rem + 0.2vw, 1.125rem);
  --text-body: clamp(0.9375rem, 0.9rem + 0.2vw, 1rem);
  --text-sm: 0.875rem;
  --text-xs: 0.75rem;

  /* Container, Radii & Elevation */
  --container-max: 1200px;
  --touch-min: 44px;
  --radius-sm: 6px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-full: 9999px;

  --shadow-card: 0 4px 16px rgba(6, 20, 43, 0.06);
  --shadow-card-hover: 0 16px 32px rgba(6, 20, 43, 0.14);
  --shadow-pillar: 0 24px 48px rgba(6, 20, 43, 0.28);
  --shadow-sticky: 0 4px 20px rgba(6, 20, 43, 0.1);
  --shadow-drawer: 0 16px 48px rgba(6, 20, 43, 0.22);
  --shadow-floating: 0 10px 25px rgba(6, 20, 43, 0.25);

  /* Motion */
  --ease-out-expo: cubic-bezier(0.22, 1, 0.36, 1);
  --dur-fast: 200ms;
  --dur-base: 350ms;
}

/* Focus Ring (Business Bay Sky Halo) */
:focus-visible {
  outline: 2px solid var(--accent-primary);
  outline-offset: 2px;
  box-shadow: 0 0 0 3px rgba(86, 180, 249, 0.45);
}

.dark-surface :focus-visible,
footer :focus-visible {
  outline: 2px solid var(--accent-sky);
  outline-offset: 2px;
  box-shadow: 0 0 0 3px rgba(86, 180, 249, 0.55);
}
```

#### Business Bay Signature Surface Classes (in `@layer components`)
- `.bb-hero-overlay`: `background: linear-gradient(135deg, rgba(6, 20, 43, 0.92) 0%, rgba(0, 32, 72, 0.80) 55%, rgba(0, 74, 153, 0.56) 100%);`
- `.bb-pillar-card`: `background: linear-gradient(160deg, rgba(0, 32, 72, 0.97) 0%, rgba(6, 20, 43, 0.99) 100%); border: 1px solid rgba(184, 194, 204, 0.25); border-top: 3px solid #004A99; box-shadow: var(--shadow-pillar);` (`hover:border-top-color: #56B4F9`)
- `.bb-cta-strip`: `background: linear-gradient(135deg, #06142B 0%, #004A99 100%);`
- `.bb-dot-grid`: `background-image: radial-gradient(#B8C2CC 1.5px, transparent 1.5px); background-size: 14px 14px;`
- `.bb-eyebrow-dark`: `background: rgba(86, 180, 249, 0.14); border: 1px solid rgba(86, 180, 249, 0.42); color: #56B4F9;`

---

### 1.3 Target `tailwind.config.ts` Token Mapping

Extend `tailwind.config.ts` `theme.extend.colors` with explicit Business Bay palette keys alongside the semantic aliases so both `bg-navy-deep` / `text-sky` and `bg-ink` / `bg-accent` work everywhere:

```ts
colors: {
  navy: {
    deep: "rgb(var(--rgb-navy-deep) / <alpha-value>)", // #06142B
    DEFAULT: "rgb(var(--rgb-navy) / <alpha-value>)",   // #002048
  },
  cobalt: {
    DEFAULT: "rgb(var(--rgb-cobalt) / <alpha-value>)",       // #004A99
    hover: "rgb(var(--rgb-cobalt-hover) / <alpha-value>)",   // #003875
  },
  sky: {
    accent: "rgb(var(--rgb-sky) / <alpha-value>)",     // #56B4F9
  },
  silver: "rgb(var(--rgb-silver) / <alpha-value>)",    // #B8C2CC
  ice: "rgb(var(--rgb-ice) / <alpha-value>)",          // #F4F7FA

  /* Preserved Semantic Tokens mapped to Business Bay */
  canvas: "rgb(var(--rgb-canvas) / <alpha-value>)",
  surface: "rgb(var(--rgb-surface) / <alpha-value>)",
  subtle: "rgb(var(--rgb-subtle) / <alpha-value>)",
  ink: {
    DEFAULT: "rgb(var(--rgb-ink) / <alpha-value>)",
    elevated: "rgb(var(--rgb-ink-elevated) / <alpha-value>)",
  },
  text: {
    primary: "rgb(var(--rgb-text-primary) / <alpha-value>)",
    secondary: "rgb(var(--rgb-text-secondary) / <alpha-value>)",
    muted: "rgb(var(--rgb-text-muted) / <alpha-value>)",
    onInk: "rgb(var(--rgb-text-on-ink) / <alpha-value>)",
    onInkMuted: "rgb(var(--rgb-text-on-ink-muted) / <alpha-value>)",
  },
  accent: {
    DEFAULT: "rgb(var(--rgb-accent-primary) / <alpha-value>)",
    hover: "rgb(var(--rgb-accent-primary-hover) / <alpha-value>)",
    sky: "rgb(var(--rgb-accent-sky) / <alpha-value>)",
    whatsapp: "rgb(var(--rgb-accent-whatsapp) / <alpha-value>)",
    whatsappHover: "rgb(var(--rgb-accent-whatsapp-hover) / <alpha-value>)",
  },
  border: {
    subtle: "rgb(var(--rgb-border-subtle) / <alpha-value>)",
    strong: "rgb(var(--rgb-border-strong) / <alpha-value>)",
  },
  status: {
    success: "rgb(var(--rgb-status-success) / <alpha-value>)",
    warning: "rgb(var(--rgb-status-warning) / <alpha-value>)",
    error: "rgb(var(--rgb-status-error) / <alpha-value>)",
  },
}
```

**Also update `src/app/layout.tsx` `viewport.themeColor`:** change `#111214` to `#06142B` (Midnight Navy).

---

### 1.4 Typography & Button Component System

- **Font Families (already wired in `src/app/layout.tsx`):**
  - Headings / Buttons / Nav: `Plus Jakarta Sans` (`font-display`, weights `600`, `700`, `800`).
  - Body / Forms / Tables: `Inter` (`font-sans`, weights `400`, `500`, `600`, `700`).
  - SKU / GSM / LKR Prices / Order IDs: `JetBrains Mono` (`font-mono`, `tabular-nums`).

- **Button Variants (all `min-h-[44px]` or `min-h-[48px]`, `rounded-sm` `6px`, `font-display font-bold tracking-[0.02em]`):**
  1. **Primary (`btn-primary`):** `bg-cobalt text-white hover:bg-cobalt-hover hover:-translate-y-0.5 shadow-sm` — used for `GET A QUOTE`, `Add to Bag`, `Submit Quotation`.
  2. **White on Dark (`btn-white`):** `bg-white text-navy-deep hover:bg-ice hover:-translate-y-0.5` — used as primary CTA inside dark Hero and `.bb-cta-strip`.
  3. **Ghost Light (`btn-ghost-light`):** `bg-white/10 text-white border-2 border-silver/65 hover:bg-white/15 hover:border-white` — secondary CTA on dark Hero (`Browse Catalog` / `WhatsApp Us`).
  4. **Outline Navy (`btn-outline-navy`):** `bg-transparent text-navy-deep border-2 border-cobalt hover:bg-cobalt hover:text-white` — secondary actions on light cards.
  5. **WhatsApp Action (`btn-whatsapp`):** `bg-accent-whatsapp text-navy-deep font-bold hover:bg-accent-whatsappHover` (high-contrast dark navy text on `#25D366`), or `#128C4A` background when paired with white text.

---

## 2. Storefront Layout & `tshirt.lk` Parity Architecture

Thread & Stitch adopts `tshirt.lk`’s proven B2B + custom apparel structural flow while fixing its UX gaps (broken `#` links, typos, zero pricing transparency, missing mid-banner CTA) and retaining the hybrid **Instant Retail Bag (LKR + COD/Bank Transfer)** alongside the **Custom Printing & Bulk Quote Flow**.

### 2.1 Two-Tier Global Header (`AnnouncementBar` + `SiteHeader`)

#### Tier 1: Top Utility Bar (`#06142B` Midnight Navy, `border-b border-silver/25`)
- **Desktop (`>=1024px`, height `40px`):**
  - **Left:** Clickable Phone(s) (`tel:`) + Email (`mailto:`) with `#56B4F9` icons.
  - **Center:** Company & Workshop tag (`Thread & Stitch · Galwila Road, Homagama`).
  - **Right:** Utility links (`Home`, `About Us`, `Gallery`, `Size Guide`, `Contact Us`, `FAQ`) + Social icon links (Facebook, Instagram, WhatsApp — `#56B4F9` hover).
- **Mobile (`<1024px`):** Collapses into a single compact `36px` announcement/contact bar showing clickable phone/WhatsApp + shipping/announcement ticker (`Islandwide COD & Bulk Dispatch from Homagama`), while full utility links move into `MobileNavDrawer`.

#### Tier 2: Main Sticky Navigation Bar (`#FFFFFF`, `sticky top-0 z-40`, `border-b border-border-subtle`, `shadow-sticky` on scroll)
- **Desktop (`>=1024px`, height `68px`–`72px`):**
  - **Left:** CMS Brand Logo (`<img>` from Media Library or dynamic SVG/wordmark fallback with Brand Name `Thread & Stitch`).
  - **Center:** **7 Primary Category Dropdowns** (all sourced from CMS `navigation.headerCategories`, clicking top-level navigates to `/shop/[slug]` and hovering/clicking chevron opens dropdown panel with `border-t-[3px] border-cobalt` and `#56B4F9` bullet indicators):
    1. **T-Shirts** → `Crew Neck`, `Polo T-Shirts`, `Single Jersey`, `Wetlook & Sports`, `Baby Pique`
    2. **Hoodies** → `Pullover Hoodies`, `Zip Hoodies`, `Corporate Fleece`
    3. **Shirts** → `Oxford Shirts`, `65/35 Work Shirts`
    4. **Uniforms** → `Corporate Uniforms`, `Aprons`, `Chef & Medical Coats`, `Overalls`
    5. **Caps** → `Twill Caps`, `Chef Caps`, `Event Caps`
    6. **Pants** → `Tricot Pants`, `Cargo & Workwear`
    7. **Gift Items** → `Tote Bags`, `Bottles & Flasks`, `Pens & Promo`
    *(Admin can rename, reorder, hide, or add categories/subcategories freely.)*
  - **Right Actions:**
    - Search Icon Button (`44×44px`) toggling slide-down search bar (`/shop?q=...`).
    - Cart / Bag Button (`44×44px+`) showing live item count badge (`bg-cobalt text-white`) — opens `CartDrawer`.
    - Primary Header CTA: **`GET A QUOTE`** (`bg-cobalt text-white hover:bg-cobalt-hover`, `min-h-[44px] px-4 rounded-sm`, links to `/get-a-quote` or `/custom-orders`).
- **Mobile (`360px`–`1023px`, height `60px`):**
  - **Left:** Hamburger Drawer button (`44×44px`).
  - **Center-Left:** Brand Logo / Truncated Wordmark (`Thread & Stitch`).
  - **Right:** Search icon (`44×44px`), Bag icon with badge (`44×44px`), and compact `Quote` pill (`min-h-[38px] px-3 bg-cobalt text-white text-xs font-bold`) or inside drawer if `<375px` to prevent crowding.

---

### 2.2 Homepage Section Hierarchy (`/` — Top to Bottom, 100% `tshirt.lk` Parity)

| Order | Section | Visibility | Layout & Business Bay Styling |
| :--- | :--- | :--- | :--- |
| **1A** | **Hero Slider Carousel** | Desktop (`hidden lg:block`) | Full-bleed `560px–620px` height container with CMS background image per slide + `.bb-hero-overlay`. **4 Slides** with Left/Right prev-next chevron buttons (`44×44px`) and bottom pagination dots (`bg-sky-accent` active). Each slide has: Eyebrow pill (`.bb-eyebrow-dark`), `H1` (`text-hero text-white`), subheadline (`text-on-dark-body`), primary `.btn-white` CTA + optional secondary `.btn-ghost-light` CTA. |
| **1B** | **Mobile Hero Promo Cards** | Mobile/Tablet (`lg:hidden`) | Replaces desktop slider on `<1024px` (per `tshirt.lk` mobile layout) with a compact dark navy hero header + **3 stacked/2-col promo cards** (`min-h-[140px]`, CMS background image + dark navy gradient overlay + `#56B4F9` eyebrow + bold title + subtitle + tap-through link to category/quote). |
| **2** | **Welcome / Company Intro Split** | All viewports | Two-column split (`lg:grid-cols-[1fr_1.05fr]`, `py-14 lg:py-20 bg-white`). **Left:** Dual overlapping workshop/apparel images framed by `.bb-dot-grid` (`#B8C2CC`) and a `#004A99` offset corner block. **Right:** Overlapping `#002048` Brand Navy card (`border-l-4 border-sky-accent`, `p-6 lg:p-10 rounded-md`) containing Eyebrow (`#56B4F9`), Heading (`text-h2 text-white`), Subheadline, Homagama workshop story (`Galwila Road, Homagama`), and working CTA button (`btn-white` → `/about`). |
| **3** | **Latest Featured Products** | All viewports | `bg-ice` (`#F4F7FA`) section. Centered Eyebrow (`text-cobalt`) + `H2` (`text-navy-deep`) + short intro paragraph. **Responsive 4-col grid on desktop / horizontal scroll-snap carousel (`scroll-px-4`) with prev/next controls on mobile**, displaying 4–8 CMS-featured products. Every card links to `/products/[slug]` and shows CMS image (`aspect-[4/5]`), category tag, product name, GSM/fabric spec, LKR price (`font-mono`), `MOQ` badge, and quick `View / Add` + `Quote` actions. |
| **4** | **3 Trust Pillars** | All viewports | `bg-white` section (`py-12 lg:py-16`). 3-column grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`). Each `.bb-pillar-card` uses `#002048 -> #06142B` gradient, `border-t-[3px] border-cobalt`, `#56B4F9` icon inside `rgba(86,180,249,0.12)` chip, `H3` title, and description/clickable phone numbers:<br>1. **Islandwide & Global Dispatch** (Fast courier from Galwila Road, Homagama)<br>2. **100% Quality & GSM Guaranteed** (Pre-shrunk combed cotton & durable prints)<br>3. **Direct 24/7 Support** (Clickable WhatsApp & Hotline `074 113 4881`). |
| **5** | **Promotional Mid-Page CTA Banner** | All viewports | Full-width `.bb-cta-strip` (`#06142B -> #004A99`), centered or split layout: Eyebrow (`#56B4F9`), `H2/H3` (`text-white`), short value paragraph (`text-on-dark-body`), and **dual action buttons** (`.btn-white` **`GET A QUOTE`** → `/get-a-quote` and `.btn-whatsapp` **`WhatsApp Us`**). *(Fixes `tshirt.lk`’s missing CTA.)* |
| **6** | **Our Valued Customers (Logo Strip)** | All viewports | `bg-white` section (`border-y border-border-subtle`). Centered `H2` (`Our Valued Customers`) + subcopy + clean grayscale-to-color hover logo marquee / wrapped grid (`grid-cols-2 sm:grid-cols-4 lg:grid-cols-6`) of CMS-managed corporate/school/brand logos (`<img>` with `object-contain max-h-12`). |
| **7** | **Client Testimonials Carousel** | All viewports | `bg-ice` section. Eyebrow + `H2` (`Kind Words from Happy Clients`), 3-column desktop / swipeable 1-col mobile carousel with prev/next arrows. Cards (`bg-white border border-border-subtle rounded-md p-6`) show 5-star `#004A99`/`#56B4F9` rating, quote headline, quote body, author name, company/role, and optional avatar/logo. |
| **8** | **Homepage FAQ Accordion Preview** | All viewports | `bg-white` section. Split or centered `max-w-3xl` container showing top 5–6 CMS-featured FAQs in accessible `<button aria-expanded>` accordions (`border border-border-subtle`, active `border-cobalt bg-ice/60`), plus `View All FAQs →` link to `/faq`. |
| **9** | **4-Column Dark Footer** | All viewports | `#06142B` Midnight Navy (`dark-surface`).<br>• **Col 1 (Brand & Vision):** CMS Logo, short blurb, WhatsApp & Call pill buttons.<br>• **Col 2 (Quick Links):** CMS column title + links (`Home`, `About Us`, `Gallery`, `Size Guide`, `Contact Us`, `FAQ`).<br>• **Col 3 (Find It Fast):** CMS column title + 7 category links.<br>• **Col 4 (Get In Touch):** Company name, **Galwila Road, Homagama, Sri Lanka**, Landline/Mobile, Email, Workshop Hours.<br>• **Bottom Copyright & Attribution Bar:** Left: `© {Year} Thread & Stitch. All rights reserved.` Right: **`Design by Infinite Web Design`** (`https://infiniteweb.dev/`) styled with `.infinite-credit-badge` (`text-silver`, bold `#FFFFFF` brand name, `hover:text-sky-accent`). |
| **Global** | **Floating Utilities** | All public pages | Bottom-right stack (`bottom-[calc(16px+env(safe-area-inset-bottom))] right-4 z-50`): **WhatsApp FAB** (`52×52px` circle or pill on desktop with `#25D366` bg & `#06142B` icon/label, `shadow-floating`) + **Scroll-to-Top** button (`44×44px`, `#002048` border `#56B4F9`, visible after `300px` scroll). |

---

### 2.3 Inner Pages & Core User Flows

1. **Shop & Category Archive (`/shop`, `/shop/[category]`):**
   - Header banner (`#002048` navy strip with breadcrumb, CMS category cover image overlay, H1, category description).
   - Controls bar: Product count, Sort dropdown (`Featured`, `Newest`, `Price: Low to High`, `Price: High to Low`), **Grid / List view toggle** (matching `tshirt.lk` parity), and Mobile "Filter" drawer button.
   - Desktop left sidebar (`260px`): Category & Subcategory checkboxes, Fabric/GSM filter, Print Method filter (`DTF`, `Screen Print`, `Embroidery`), and quick "Need Bulk Pricing? Get a Quote" card.
   - Product Card: `4:5` image (`object-cover bg-ice`), category eyebrow, title, GSM/fit line, LKR price (`Rs. 2,450`) + optional compare-at strikethrough, color swatch dots, and dual action row (`Quick View` / `Add to Bag` + `Bulk Quote`).

2. **Product Detail Page (`/products/[slug]`):**
   - Two-column desktop layout (`lg:grid-cols-[1.05fr_0.95fr]`):
     - **Left:** Main zoomable image gallery (`bg-ice rounded-md border border-border-subtle`) + thumbnail strip (`>=56×56px` touch targets).
     - **Right:** Breadcrumb, Category badge, `H1` title, SKU, LKR price + bulk tier cue (`From Rs. 1,450/pc for 50+ qty`), `tshirt.lk`-style **Specification Table** (`Colour`, `Thickness / GSM`, `Fabric`, `Fit`, `MOQ`, `Logo / Print Options`), Color Swatch picker, `XS`–`XXL` Size Pill selector (`44×44px` min) + `Size Guide` modal link, Quantity stepper, **`Add to Bag`** (`btn-primary`), **`Request Bulk Quote for This Item`** (`btn-outline-navy` → `/get-a-quote?product=[slug]`), and **`Order on WhatsApp`** (`btn-whatsapp`).
   - Below fold: Tabs (`Description & Care`, `Fabric & Print Specs`, `Bulk Pricing Tiers`, `Delivery & Exchange`).

3. **Quote Request & Custom Printing Flow (`/get-a-quote` & `/custom-orders`):**
   - **Unified Route Support:** Serve identical CMS-driven page at `/get-a-quote` (`tshirt.lk` parity) and `/custom-orders` (existing route continuity).
   - **Top Section — Print Methods & Bulk Tiers Showcase:** Cards for `DTF Full-Color`, `Screen Printing`, `Embroidery`, `Sublimation` (with CMS sample images, MOQ, turnaround days, best-for tags).
   - **Main Split — Interactive Estimator + Quotation Form:**
     - **Left Column (`lg:sticky lg:top-24`):**
       - Live **LKR Bulk Estimator Summary** (updates unit range & total LKR range dynamically from Garment Blank + Print Method + Quantity + Placements; shows consistent MOQ without `tshirt.lk`'s 50 vs 100 mismatch).
       - Direct Homagama Contact Card (`Galwila Road, Homagama`, clickable WhatsApp, hotline, Facebook/Instagram links).
     - **Right Column (`bg-white border border-border-subtle rounded-md p-6`):**
       - `Name *`
       - `Email *`
       - `Contact Number *` (Sri Lankan `07X` validation: `074 113 4881` / `+94 74...`)
       - `Category *` (CMS categories select)
       - `Garment Style / Fabric *` (e.g., `220 GSM Polo`, `180 GSM Crew Neck`, `240 GSM Oversized`)
       - `Print Method *` (`DTF`, `Screen Print`, `Embroidery`, `Sublimation`, `Blank / No Print`)
       - `Placements` (Multi-select pills: `Full Front`, `Left Chest`, `Full Back`, `Sleeve`)
       - `Quantity *` (Quick tier chips + numeric input respecting method MOQ)
       - `Artwork Upload` (`PNG/PDF/AI/SVG`, or toggle `"Need Thread & Stitch design help"`)
       - `Target Delivery Date` & `Message / Notes`
       - Submit Button: **`Request Quotation`** (`btn-primary w-full min-h-[48px]`) + secondary **`Send Summary via WhatsApp`** (`btn-whatsapp w-full`).
   - **Confirmation State:** Displays Quote Reference ID, itemized summary, and 1-click WhatsApp confirmation link.

4. **About (`/about`), Size Guide (`/size-guide`), Gallery (`/gallery`), Contact (`/contact`), FAQ (`/faq`), Cart (`/cart`), Checkout (`/checkout`):**
   - All headings, body copy, Homagama workshop map/address, size chart tables (`cm`/`in` toggle), gallery portfolio photos, 15+ categorized FAQs, bank transfer instructions, and district shipping rates (`Rs. 350` Colombo / `Rs. 550` outstation, free threshold configurable in Admin) read 100% from CMS.
   - `StoreContext.tsx` cart storage key MUST be updated from `ceylon_tee_cart_v1` to `thread_and_stitch_cart_v1`.

---

## 3. 100% Admin-Editable CMS Field-Mapping Matrix

Every visual text node and `<img>` element on the storefront maps to a single key inside `CmsSnapshot`. Frontend Dev must consume these keys via server-side `getCmsSnapshot()` / client context with **no hardcoded fallback copy or hardcoded local SVG/static strings** (except structural error boundaries if DB is unreachable).

### 3.1 Global Chrome & Site Settings (`cms.siteSettings` & `cms.navigation`)

| Storefront Element | Location | CMS Key Path | Admin Tab |
| :--- | :--- | :--- | :--- |
| Brand Name & Tagline | `<title>`, Header, Footer, Checkout | `siteSettings.brandName`, `siteSettings.tagline` | Site Settings |
| Header & Footer Logo + Favicon | Tier 2 Header, Footer, `<head>` | `siteSettings.logoMediaId`, `siteSettings.logoDarkMediaId`, `siteSettings.faviconMediaId` | Site Settings |
| Announcement Ticker Items | Tier 1 Top Bar / Mobile Ticker | `siteSettings.announcements[]` (`id`, `text`, `linkHref`, `isActive`) | Site Settings |
| Phone Numbers, Hotline, Email | Tier 1 Top Bar, Trust Pillar 3, Footer, Contact | `siteSettings.phones[]`, `siteSettings.whatsappNumber`, `siteSettings.whatsappDisplay`, `siteSettings.email` | Site Settings |
| Physical Address & Map URL | Tier 1 Center label, About, Contact, Footer | `siteSettings.addressLine`, `siteSettings.city`, `siteSettings.district`, `siteSettings.country`, `siteSettings.googleMapsEmbedUrl` | Site Settings |
| Social Links | Tier 1 Top Bar, Quote Left Col, Footer | `siteSettings.socialLinks[]` (`platform`, `url`, `isActive`) | Site Settings |
| Shipping & Payment Rules | Cart Drawer, Checkout, Footer badges | `siteSettings.currencyCode`, `siteSettings.freeShippingThresholdLkr`, `siteSettings.colomboShippingLkr`, `siteSettings.outstationShippingLkr`, `siteSettings.bankDetails`, `siteSettings.paymentBadges[]` | Site Settings |
| Footer Copyright & Design Credit | Footer Bottom Bar | `siteSettings.copyrightText`, `siteSettings.creditLabel` (`Design by Infinite Web Design`), `siteSettings.creditUrl` (`https://infiniteweb.dev/`) | Site Settings |
| Default SEO & OG Image | `layout.tsx` `generateMetadata` | `siteSettings.seoDefaultTitle`, `siteSettings.seoTitleTemplate`, `siteSettings.seoDefaultDescription`, `siteSettings.ogImageMediaId` | Site Settings |
| Tier 1 Utility Links | Top Utility Bar & Mobile Drawer | `navigation.utilityLinks[]` (`id`, `label`, `href`, `order`, `isVisible`) | Navigation & Footer |
| Tier 2 7-Category Dropdowns | Main Sticky Header & Mobile Drawer | `navigation.headerCategories[]` (`id`, `label`, `href`, `order`, `isVisible`, `children[]`) | Navigation & Footer |
| Header Primary CTA | Main Sticky Header & Mobile Drawer | `navigation.headerCta` (`label`, `href`, `isVisible`) | Navigation & Footer |
| 4-Column Footer | `SiteFooter` | `navigation.footerColumns[]` (`id`, `title`, `order`, `links[]`) | Navigation & Footer |

### 3.2 Homepage Sections (`cms.homeSections`)

| Section | CMS Key Path | Editable Fields (Text & Images) | Admin Tab |
| :--- | :--- | :--- | :--- |
| **Desktop Hero Slider (4 slides)** | `homeSections.heroSlides[]` | `id`, `order`, `isVisible`, `eyebrow`, `headline`, `subheadline`, `primaryCtaLabel`, `primaryCtaHref`, `secondaryCtaLabel`, `secondaryCtaHref`, `desktopImageMediaId`, `imageAlt` | Home Builder |
| **Mobile Hero Promo Cards (3 cards)** | `homeSections.mobilePromoCards[]` | `id`, `order`, `isVisible`, `eyebrow`, `title`, `subtitle`, `href`, `imageMediaId`, `imageAlt` | Home Builder |
| **Welcome / About Split** | `homeSections.welcomeSplit` | `isVisible`, `eyebrow`, `heading`, `subheading`, `body`, `ctaLabel`, `ctaHref`, `primaryImageMediaId`, `primaryImageAlt`, `secondaryImageMediaId`, `secondaryImageAlt` | Home Builder |
| **Featured Products Block** | `homeSections.featuredProducts` | `isVisible`, `eyebrow`, `heading`, `introCopy`, `productIds[]` (ordered), `viewAllLabel`, `viewAllHref` | Home Builder |
| **3 Trust Pillars** | `homeSections.trustPillars` | `isVisible`, `items[]` (`id`, `order`, `iconName`, `title`, `description`, `linkLabel`, `linkHref`) | Home Builder |
| **Mid-Page Promo CTA Banner** | `homeSections.promoBanner` | `isVisible`, `eyebrow`, `heading`, `body`, `primaryCtaLabel`, `primaryCtaHref`, `secondaryCtaLabel`, `secondaryCtaHref`, `bgImageMediaId` | Home Builder |
| **Valued Customers Logo Strip** | `homeSections.customerLogos` | `isVisible`, `heading`, `subcopy`, `logos[]` (`id`, `name`, `mediaId`, `alt`, `href`, `order`) | Home Builder |
| **Testimonials Carousel Block** | `homeSections.testimonialsSection` | `isVisible`, `eyebrow`, `heading`, `featuredOnly` (pulls from `cms.testimonials[]`) | Home Builder & Testimonials |
| **Home FAQ Preview Block** | `homeSections.faqPreview` | `isVisible`, `eyebrow`, `heading`, `maxItems`, `ctaLabel`, `ctaHref` (pulls from `cms.faqs[]`) | Home Builder & FAQs |

### 3.3 Catalog, Print Services, Testimonials, FAQs & Inner Pages

| Entity / Page | CMS Key Path | Editable Fields (Text & Images) | Admin Tab |
| :--- | :--- | :--- | :--- |
| **Categories** | `cms.categories[]` | `id`, `name`, `slug`, `parentId`, `description`, `coverImageMediaId`, `coverImageAlt`, `order`, `isVisible`, `seoTitle`, `seoDescription` | Catalog |
| **Products** | `cms.products[]` | `id`, `name`, `slug`, `sku`, `categoryId`, `badge`, `priceLkr`, `compareAtLkr`, `gsm`, `fabric`, `fit`, `moq`, `printOptionsLabel`, `isCustomizable`, `isFeatured`, `isVisible`, `shortDescription`, `fullDescription`, `highlights[]`, `colors[]` (`name`, `hex`, `galleryMediaIds[]`, `stockBySize: {XS..XXL}`), `seoTitle`, `seoDescription` | Catalog |
| **Custom Print Services** | `cms.printServices` | `pageTitle`, `pageSubtitle`, `methods[]` (`id`, `name`, `moq`, `turnaround`, `description`, `sampleMediaId`, `sampleAlt`), `garmentBlanks[]` (`id`, `name`, `gsm`, `baseLowLkr`, `baseHighLkr`), `quantityTiers[]` (`minQty`, `label`, `discountPct`), `placements[]`, `quoteFormLabels` | Print & Pages |
| **Testimonials** | `cms.testimonials[]` | `id`, `authorName`, `companyOrRole`, `rating`, `headline`, `quote`, `avatarMediaId`, `isFeatured`, `order` | Testimonials & FAQs |
| **FAQs** | `cms.faqs[]` | `id`, `category`, `question`, `answer`, `order`, `isFeaturedOnHome` | Testimonials & FAQs |
| **Inner Pages Copy & Images** | `cms.pagesContent` | `.about` (hero, story sections, workshop gallery images), `.sizeGuide` (unit labels, fit notes, measurement rows), `.contact` (hero, hours, exchange policy), `.gallery` (portfolio items with `mediaId`, `title`, `categoryTag`), `.shop` (hero banner, empty state copy), `.checkout` (labels, confirmation copy) | Print & Pages |
| **Media Library** | `cms.mediaLibrary[]` | `id`, `url`, `filename`, `sourceType` (`upload` \| `external_url`), `mimeType`, `width`, `height`, `sizeBytes`, `alt`, `createdAt` | Media Library |

---

## 4. `/admin` Dashboard UI & UX Specification

The Admin Panel uses the same **Business Bay** design system for visual clarity: Midnight Navy (`#06142B`) navigation sidebar, Ice (`#F4F7FA`) workspace canvas, Crisp White (`#FFFFFF`) editor cards, and Royal Cobalt (`#004A99`) primary save/create actions.

### 4.1 `/admin/login`
- Centered single card (`max-w-[420px]`) on `#06142B` Midnight Navy canvas with subtle `.bb-dot-grid` background.
- Shows Thread & Stitch logo/title, `Admin Portal` eyebrow (`#56B4F9`), `Username`, `Password` (with show/hide toggle), `Sign In` (`btn-primary w-full min-h-[48px]`), inline validation/error banner (`#B42318`), and `← Back to Storefront` link.

### 4.2 Admin Workspace Shell
- **Desktop (`>=1024px`):** Fixed `256px` Left Sidebar (`#06142B`, text `#E2E8F0`, active item `#004A99` with `#56B4F9` left accent border) + Sticky `64px` Top Bar (`#FFFFFF`, `border-b border-border-subtle`) + Scrollable Workspace (`#F4F7FA`).
- **Mobile/Tablet (`<1024px`):** Top Bar with Hamburger drawer toggle (`44×44px`), active section title, and `View Site ↗` icon button. Sidebar slides over as a `100dvh` drawer.
- **Top Bar Controls:**
  - Active Page Title + Unsaved Changes pill (`amber` when dirty).
  - **`View Live Site ↗`** button (opens `/` in new tab).
  - **`Sign Out`** button.
- **Dirty-State Sticky Save Bar:** Appears at bottom of viewport whenever a settings/section form has unsaved edits (`Discard Changes` + `Save & Publish Now`). Saving triggers instant Next.js revalidation and displays a top-right confirmation toast (`Saved & published to live storefront`).

### 4.3 Admin Navigation Tabs & Detailed Module Flows

1. **`Overview & Inbox` (`/admin`)**
   - **KPI Strip (4 cards):** Active Products, Media Assets, Pending Quotes, New Retail Orders.
   - **3 Sub-tabs:** `Custom Print Quotes` | `Retail Orders` | `Contact Inquiries`.
   - **Table / Mobile Card List:** Order/Quote ID, Customer Name, SL Mobile (`07X`), Category/Items, LKR Total or Est. Range, Status Badge (`New`, `Quoted`, `In Production`, `Dispatched`, `Completed`, `Cancelled`), Date.
   - **Detail Slide-Over Drawer:** View full specs, download uploaded customer artwork, update status dropdown, add internal note, and click **`Reply on WhatsApp`** (opens pre-filled `wa.me` link).

2. **`Site Settings & Branding` (`/admin/settings`)**
   - Accordion/card sections: **Identity & Logos** (Brand Name, Tagline, Logo Light/Dark via `<MediaPickerField />`, Favicon), **Announcements** (Add/Remove/Toggle ticker items), **Contact & Homagama Location** (Address, City, Phones, WhatsApp, Email, Maps Embed URL, Socials), **Shipping & Payments** (LKR rates, Bank details, Payment badges), **Footer Credit & Default SEO** (`Design by Infinite Web Design`, URL, OG Image via `<MediaPickerField />`).

3. **`Navigation & Footer` (`/admin/navigation`)**
   - **Tier 1 Utility Links** & **Tier 2 7-Category Mega-Menu Builder**: Reorder arrows (`↑` / `↓`), inline label/URL edit, nested subcategory repeater (`Add Subcategory`), visibility eye toggle, delete icon with confirmation.
   - **Header CTA Editor** (`GET A QUOTE` label + target URL).
   - **4-Column Footer Builder**: Edit column titles and add/reorder/delete links per column.

4. **`Home Page Builder` (`/admin/home`)**
   - Ordered list of the 8 homepage blocks matching `tshirt.lk` (Hero Slider, Mobile Promo Cards, Welcome Split, Featured Products, 3 Trust Pillars, Mid-Page CTA, Customer Logos, Testimonials/FAQ preview).
   - Each block card has: Visibility switch (`Show / Hide`), Expand/Collapse editor, and `Preview Section` anchor link.
   - **Hero Slides Repeater (4 slides default, add/delete enabled):** Slide image via `<MediaPickerField />` (recommended `1920×800`), Eyebrow, H1, Subheadline, Primary/Secondary CTAs.
   - **Mobile Promo Cards Repeater (3 cards):** Image picker (`800×600`), Eyebrow, Title, Subtitle, Link.
   - **Valued Customers Logo Grid:** Multi-add logos via Media Picker, edit client name/alt text, reorder, delete.

5. **`Products & Categories` (`/admin/catalog`)**
   - Two sub-tabs: **`Products`** and **`Categories`**.
   - **Products List:** Search bar, Category filter, visibility badge, stock status, LKR price, Edit & Delete buttons, `+ Add Product` (`btn-primary`).
   - **Product Editor Drawer/Page:**
     - Basic Info (Name, Auto-slug, SKU, Category dropdown, Badge, Featured toggle, Visible toggle).
     - Pricing & Apparel Specs (Price LKR, Compare-at LKR, GSM, Fabric, Fit, MOQ, Logo/Print options).
     - Copy (Short description, Full description, Highlights repeater).
     - **Color Variants & Multi-Image Gallery:** Add color variant (Name + Hex color picker), attach 1–6 images per color from `<MediaPickerModal />` with primary image star & reorder arrows, and edit `XS`–`XXL` numeric stock inputs in a compact 6-cell grid.
     - SEO fields (`seoTitle`, `seoDescription`).
   - **Categories List & Modal:** Name, Slug, Parent Category (for dropdown nesting), Cover Image picker, Order, Visible toggle, SEO fields.

6. **`Print Services & Inner Pages` (`/admin/pages`)**
   - Sub-tabs: **`Custom Print Tiers`**, **`About Page`**, **`Size Guide`**, **`Gallery`**, **`Contact & Checkout`**.
   - Full editing of Print Methods (MOQ, turnaround, sample image), Garment Blanks (GSM, LKR low/high), Bulk Tier discounts, Size Guide measurement table rows (`XS`–`XXL` chest/length/shoulder in cm/in), and Gallery portfolio cards.

7. **`Testimonials & FAQs` (`/admin/content`)**
   - Sub-tabs: **`Testimonials`** (Author, Company, Star Rating 1–5, Headline, Quote, Avatar/Logo picker, Featured toggle, Order, Delete) and **`FAQs`** (Category select, Question, Answer, Show on Home toggle, Order, Delete).

8. **`Media Library` (`/admin/media`) & Reusable `<MediaPickerModal />`**
   - **Standalone `/admin/media` Page:**
     - **Upload Zone:** Drag-and-drop or file browser (`multipart/form-data` → `POST /api/admin/media/upload`, accepts `.png`, `.jpg`, `.jpeg`, `.webp`, `.svg`, max `5 MB` per file, live upload progress & error message).
     - **Add by Image URL:** Input URL + Alt Text → `POST /api/admin/media/url` with instant thumbnail preview check.
     - **Media Grid:** Square thumbnail cards (`bg-ice`), filename/source badge (`Uploaded` vs `External URL`), dimensions, `Used in N places` pill, inline `Edit Alt Text`, `Copy URL`, and `Delete` button.
     - **Delete Confirmation Modal:** Lists any active storefront references (e.g., *"Used in Hero Slide 1 and 2 products"*). Confirming deletes the asset and clears/unlinks references safely so no broken `<img>` tags remain.
   - **Reusable `<MediaPickerModal />`:** Opened by clicking `Choose / Upload Image` on any image slot in `/admin`. Supports selecting an existing library image, uploading a new file on the spot, or pasting an external URL without leaving the current editor form.

---

## 5. Responsive Breakpoints & Mobile/Android (`360px`–`412px`) Rules

| Viewport Tier | Target Widths | Grid & Layout Rules | Touch & Performance Guardrails |
| :--- | :--- | :--- | :--- |
| **Compact Android** | `360px` – `390px` | Single-column stacks (`grid-cols-1`), `16px` page gutters (`px-4`), `3` stacked Mobile Promo Cards instead of desktop hero slider, horizontal scroll-snap Featured Products carousel (`snap-x snap-mandatory`), `overflow-x: clip` on root wrappers. | All interactive controls `>= 44×44px` (`min-h-[44px] min-w-[44px]`); inputs use `text-base` (`16px`) to prevent mobile browser auto-zoom; `min-w-0` + `wrap-anywhere` on flex/grid children. |
| **Standard Android** | `412px` (Pixel / Galaxy) | Same mobile layout with `2-column` option for compact Category/Logo strips (`grid-cols-2 gap-3`), `100dvh` slide-over `MobileNavDrawer` & `CartDrawer`. | Bottom WhatsApp FAB clears `env(safe-area-inset-bottom)` + `16px`; sticky Checkout/Quote summary bars never overlap the FAB (`pb-20` clearance). |
| **Tablet** | `768px` – `1023px` | `24px` gutters (`px-6`), `2-column` product & pillar grids (`md:grid-cols-2`), `3-col` Mobile Promo Cards (`md:grid-cols-3`), Admin sidebar remains slide-over drawer. | Tables in Checkout/Size Guide/Admin convert to stacked cards or horizontally scrollable `overflow-x-auto` containers with visible shadow hint. |
| **Desktop** | `1024px` – `1440px+` | `max-w-[1200px]` (`--container-max`), `32px` gutters (`lg:px-8`), 2-tier Header with 7 hover/click category dropdowns, 4-slide Hero Carousel, 2-col Welcome Split, 4-col Product grid, 3-col Trust Pillars, 4-col Dark Footer, persistent `256px` Admin sidebar. | Keyboard focus rings (`:focus-visible` Sky Halo), `prefers-reduced-motion` disables transitions/animations, all images render with explicit `aspect-*` containers to prevent CLS (`< 0.1`). |
