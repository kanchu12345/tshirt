# DevOps & Deployment Plan — Ceylon Tee Co. (T-Shirts Website)

- **Project Path:** `H:\web developments\tshrits`
- **Owner:** DevOps Engineer
- **Phase:** Phase 1 — Repository & DevOps Foundation
- **Status:** Ready for Phase 2–4 handoffs (no app scaffolding created yet; deferred to Phase 3 per `PROJECT_PLAN.md`)

---

## 1. Local Development Workflow & Git Conventions

### Branching Strategy
- **`main`**: Production-ready branch; only updated after QA sign-off and passing CI checks.
- **`dev` (optional integration branch)**: Use if Frontend and Backend work in parallel during Sprint 2 before merging to `main`.
- **Short-lived feature/fix branches**:
  - `feat/<scope>` (e.g., `feat/catalog-filters`, `feat/whatsapp-checkout`)
  - `fix/<scope>` (e.g., `fix/android-360px-overflow`)
  - `docs/<scope>` (e.g., `docs/ui-ux-spec`)
  - `chore/<scope>` (e.g., `chore/ci-workflow`)

### Commit Message Convention (Conventional Commits)
- Format: `<type>(<scope>): <imperative summary>`
- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `ci`
- Examples:
  - `chore(repo): initialize git repository and .gitignore`
  - `feat(cart): add WhatsApp quick-order payload builder`
  - `fix(layout): resolve horizontal overflow at 360px viewport`

### Local Development Rules
- Never commit `.env` or `.env.local`; commit `.env.example` with non-secret placeholder keys only.
- Keep `npm run lint`, `npm run typecheck` (or `tsc --noEmit`), and `npm run build` green before handing off to QA.
- Lock dependencies via `package-lock.json` (or `pnpm-lock.yaml`) once Phase 3 scaffolding begins.

---

## 2. Hosting Options (Sri Lanka & Infinite Creative)

Select the hosting target in Sprint 2 / Phase 3 once Frontend Dev and Backend Dev finalize whether the app uses SSR/API routes or static export:

| Option | Best For | Pros for Sri Lanka / Infinite Creative | Trade-offs |
| --- | --- | --- | --- |
| **Vercel (Recommended for Next.js SSR/API)** | Next.js App Router with API routes (custom order inquiries, artwork upload, future PayHere webhook) | Zero-config CI/CD previews on every PR, fast global CDN edge caching, built-in HTTPS & custom domain support | Serverless cold starts if heavy backend logic is added; free tier limits on commercial team seats |
| **Cloudflare Pages** | Static / Jamstack (Vite + React or Next.js static export) + optional Workers | Strong Asia/Colombo edge routing latency, generous free bandwidth, free SSL | Full Next.js Node runtime features require Cloudflare adapter setup |
| **GitHub Pages** | Pure static storefront (WhatsApp checkout + client-side cart, no server API) | Rs. 0 hosting cost, simple GitHub Actions deploy from `main` | Static-only (no server-side API routes, no server-side form storage or PayHere webhook handling); requires basePath config if not using a custom domain |

**Default Recommendation:**
- Start with **Vercel** if Backend Dev implements `/api/*` endpoints (custom quote / artwork upload / COD order logging).
- Use **Cloudflare Pages** or **GitHub Pages** if the final build is 100% static with WhatsApp + third-party form handling.

---

## 3. Environment Variables Checklist

Once Phase 3 scaffolding creates `.env.example`, verify these variables per environment (Local / Preview / Production):

- **Site & Branding**
  - `NEXT_PUBLIC_SITE_URL` (or `VITE_SITE_URL`) — Canonical production URL (required for `sitemap.xml`, `robots.txt`, and Open Graph tags)
  - `NEXT_PUBLIC_BRAND_NAME` — Brand display name (default: `Ceylon Tee Co.`)
- **Sri Lanka Contact & WhatsApp Checkout**
  - `NEXT_PUBLIC_WHATSAPP_NUMBER` — Sri Lanka WhatsApp order number in international format without `+` (e.g., `94741134881` from `0741134881`, pending user confirmation)
  - `NEXT_PUBLIC_CURRENCY` — `LKR`
- **Forms / Custom Order Artwork Upload (if server-backed)**
  - `ORDER_NOTIFY_EMAIL` / `SMTP_*` or form provider key — Server-only secret (never prefix with `NEXT_PUBLIC_` or `VITE_`)
  - `UPLOAD_STORAGE_URL` / `UPLOAD_TOKEN` — Server-only secret if custom artwork uploads go to object storage
- **Future Payment Gateway (PayHere — when enabled)**
  - `NEXT_PUBLIC_PAYHERE_MERCHANT_ID` — Merchant ID
  - `PAYHERE_MERCHANT_SECRET` — Server-only secret for hash/webhook verification
  - `PAYHERE_SANDBOX` — `true` in Preview/Staging, `false` in Production

---

## 4. CI Checks Pipeline (Sprint 2–3 Setup)

When Phase 3 creates `package.json`, DevOps will add `.github/workflows/ci.yml` running on every push and PR to `main`:

1. **Install:** `npm ci` (cached Node LTS 20/22)
2. **Lint:** `npm run lint` (ESLint / formatting check)
3. **Typecheck:** `npm run typecheck` (or `npx tsc --noEmit`)
4. **Production Build:** `npm run build` (verify zero build errors and valid static/SSR output)
5. **Responsive & Link Smoke Check:**
   - Verify no horizontal overflow at mobile viewports (`360px`, `390px`, `412px`) and desktop (`1280px`)
   - Verify SEO artifacts exist in build output (`robots.txt`, `sitemap.xml`, OG meta tags, JSON-LD)
   - Verify Infinite Design footer credit link (`https://infiniteweb.dev/`) and WhatsApp checkout link format

---

## 5. QA-to-Production Handoff Gate

Production deployment happens **only** after all criteria below pass:

- [ ] **QA Sign-Off (`docs/06-qa-report.md`):** Zero blocker/critical defects; Android responsive check (`360px`, `390px`, `412px`) verified with zero horizontal scroll.
- [ ] **CI Green:** `lint`, `typecheck`, and `build` pass on the exact release commit.
- [ ] **Secrets & Config Audit:** `.env*` excluded from git; production environment variables populated in hosting dashboard; `0741134881` / `94741134881` and brand name confirmed by user.
- [ ] **SEO & Credits Verified:** Canonical URLs, `robots.txt`, `sitemap.xml`, meta descriptions, and Infinite Design credit (`https://infiniteweb.dev/`) confirmed in production build.
- [ ] **DNS / SSL & Smoke Test:** Custom domain (if configured) resolves over HTTPS, and live smoke test confirms catalog, cart, WhatsApp checkout link, and custom order form work end-to-end.
