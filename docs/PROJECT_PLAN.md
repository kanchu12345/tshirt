# T-Shirts Website — Project & Sprint Plan

- **Project Folder:** `H:\web developments\tshrits`
- **Created:** 2026-12-07
- **Project Manager:** Project Manager Bot
- **Initial Folder State:** Empty (`0` files/directories at kickoff)

---

## 1. Project Scope & Sensible Defaults (Sri Lanka Market)

Because `H:\web developments\tshrits` started empty with no prior brief or brand files, the following sensible defaults apply unless overridden by the user:

- **Brand / Storefront Concept:** Sri Lanka-focused modern T-shirt & custom apparel storefront (ready-to-wear graphic/oversized/basic tees + custom & bulk printing orders for teams/events). Placeholder brand name: **Ceylon Tee Co.** (easily configurable via data/config).
- **Currency & Pricing:** **LKR (Rs.)** — e.g., Rs. 2,400–4,500 retail tees; bulk/custom quote tier.
- **Order & Payment Flow:**
  - Interactive shopping cart + **WhatsApp Quick Order** (pre-filled order message to Sri Lanka contact number placeholder/default `0741134881` — confirm with user before production launch)
  - Cash on Delivery (COD) / Bank Transfer checkout request form (and architecture ready for PayHere/card gateway integration)
- **Key Pages & Features (Canonical Routes):**
  1. **Home (`/`):** Hero banner, featured collections (Oversized, Graphic, Essentials, Custom/Bulk), bestsellers grid, fabric & print quality highlights, testimonials, WhatsApp CTA.
  2. **Shop / Catalog (`/shop` & `/shop/[category]`):** Category & fit filters, size selector (`XS`–`XXL`), color swatches, quick-view bottom sheet/modal, applied filter chips.
  3. **Product Detail (`/products/[slug]`):** Multi-angle gallery, color swatches, `XS`–`XXL` size selector, GSM/care specs, interactive **Size Guide** modal.
  4. **Custom & Bulk Orders (`/custom-orders`):** T-shirt style/print method selector (Screen Print, DTF, Embroidery), quantity estimator, artwork upload/inquiry form + WhatsApp quote.
  5. **Size Guide (`/size-guide`):** Dedicated flat-lay `cm` / `in` measurement guide (`XS`–`XXL`) for Oversized and Regular fits.
  6. **About & Quality (`/about`):** GSM fabric specs (180–240 GSM combed cotton), Sri Lankan craftsmanship, delivery timelines (Colombo & islandwide).
  7. **Contact / FAQ (`/contact`):** Delivery, returns, sizing FAQ, contact form & WhatsApp link.
  8. **Checkout (`/checkout`) & Persistent Cart Drawer:** Slide-over cart with Rs. 7,500 free-delivery bar, COD / Bank Transfer / PayHere-ready checkout, and 1-tap WhatsApp Quick Order.
  *(Route Alignment Note: Use `/shop/[category]` for collection pages and `/products/[slug]` for Product Detail Pages to avoid Next.js App Router segment conflicts under `/shop/`.)*
- **Technical & Quality Baseline:**
  - **Responsive Design:** 100% mobile-first responsive across Android viewports (`360px`, `390px`, `412px`), tablet (`768px`), and desktop (`1280px+`), zero horizontal overflow.
  - **Tech Stack:** Next.js (App Router) or Vite + React + Tailwind CSS (with clean JSON/API product & order endpoints; exact static/full-stack build decided in Sprint 2 based on hosting target).
  - **SEO & Credits:** Clean semantic HTML, Open Graph/meta tags, `robots.txt`, `sitemap.xml`, JSON-LD Product/Store schema, and footer design credit placeholder for **Infinite Design** (`https://infiniteweb.dev/`).

---

## 2. Team Roles & Upstream Dependencies

Each teammate must focus strictly on their specialized role, wait for upstream inputs where specified, and save deliverables inside `H:\web developments\tshrits\`.

| Phase | Teammate | Deliverable Path | Upstream Dependency |
| --- | --- | --- | --- |
| **Phase 1 (Now)** | **Web Researcher** | `docs/01-research.md` | None (starts immediately) |
| **Phase 1 (Now)** | **DevOps Engineer** | `.gitignore`, Git init, `docs/00-devops-plan.md` | None (starts immediately) |
| **Phase 2** | **UI/UX Designer** | `docs/02-ui-ux-spec.md` | `docs/01-research.md` |
| **Phase 2** | **Copywriter** | `docs/03-copy-content.json` & `docs/03-copy-guide.md` | `docs/01-research.md` |
| **Phase 2** | **SEO Specialist** | `docs/04-seo-spec.md` | `docs/01-research.md` |
| **Phase 3** | **Backend Dev** | `src/` API / data models & `docs/05-backend-api.md` | `docs/02-ui-ux-spec.md` |
| **Phase 3** | **Frontend Dev** | `src/` responsive web app & components | `docs/02-ui-ux-spec.md`, `docs/03-copy-content.json`, `docs/04-seo-spec.md`, Backend API contract |
| **Phase 4** | **QA Tester** | `docs/06-qa-report.md` (functional + Android mobile audit) | Frontend & Backend build |
| **Phase 4** | **DevOps Engineer** | Production build verification, CI/CD & deploy config | QA sign-off |

---

## 3. Sprint Roadmap

- **Sprint 1 — Discovery, Architecture & Content (Current):**
  - Initialize Git & DevOps plan (`DevOps Engineer`).
  - Complete Sri Lanka & global T-shirt e-commerce research (`Web Researcher`).
  - Produce UI/UX design system & mobile-first wireframes (`UI/UX Designer`).
  - Write brand/product/CTA copy in Sri Lankan context (`Copywriter`).
  - Define keyword, metadata, and schema specification (`SEO Specialist`).
- **Sprint 2 — Core Implementation:**
  - Build product catalog data/API, cart/checkout/custom-order backend endpoints (`Backend Dev`).
  - Implement responsive frontend pages, cart drawer, WhatsApp checkout, size guide, and custom order form (`Frontend Dev`).
- **Sprint 3 — QA, Optimization & Deployment:**
  - Full functional, Android viewport (`360px`–`412px`), and link/console audit (`QA Tester`).
  - Production build, SEO file verification, and deployment pipeline setup (`DevOps Engineer`).

---

## 4. Open Decisions for User Confirmation (Non-Blocking Defaults Active)

1. **Brand Name & Logo:** Currently defaulted to **Ceylon Tee Co.** (placeholder).
2. **Product Catalog & Exact LKR Prices:** Using sample Sri Lankan retail T-shirt SKUs and LKR pricing until user provides real inventory/photos.
3. **Contact Phone / WhatsApp & Social Links:** Defaulting to placeholder Sri Lanka WhatsApp checkout format (`0741134881` pending user confirmation).
4. **Hosting Target:** Defaulting to Vercel / GitHub Pages-ready build.
