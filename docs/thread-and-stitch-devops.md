# Thread & Stitch — DevOps & Deployment Runbook (Phase 7)

- **Project:** Thread & Stitch (Corporate & Custom Apparel Storefront + Admin CMS)
- **Location:** Galwila Road, Homagama, Sri Lanka
- **Workspace:** `H:\web developments\tshrits`
- **Branch:** `main`
- **Design Credit:** Infinite Web Design (`https://infiniteweb.dev/`)

---

## 1. Local Run & Production Build

### Prerequisites
- **Node.js** 20 LTS or 22 LTS
- **npm** (uses `package-lock.json`)

### Local Development
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a local environment file from the committed template (never commit `.env` or `.env.local`):
   ```bash
   cp .env.example .env.local
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` for the storefront and `http://localhost:3000/admin` for the CMS portal.

### Typecheck, Lint & Production Build
Run these checks before every release:
```bash
npx tsc --noEmit
npm run lint
npm run build
npm run start
```
- `npm run build` compiles the Next.js 15 App Router production bundle into `.next/`.
- `npm run start` launches the production Node.js server (defaults to port `3000`).

---

## 2. Required Production Environment Variables

Configure the following environment variables in your hosting provider (or `.env.local` for local verification). Do **not** commit real secrets to Git.

| Variable | Visibility | Required in Prod | Description |
| :--- | :--- | :--- | :--- |
| `ADMIN_USERNAME` | Server-only | Yes | Username for `/admin/login` (`POST /api/admin/login`). Override the dev default (`admin`). |
| `ADMIN_PASSWORD` | Server-only | Yes | Strong password for `/admin/login`. Override the dev fallback before going live. |
| `ADMIN_SESSION_SECRET` | Server-only | Yes | Random 32+ character HMAC-SHA256 secret used to sign the `ts_admin_session` HTTP-only cookie (generate with `openssl rand -hex 32`). `src/lib/admin-auth.ts` logs a warning in production if omitted. |
| `NEXT_PUBLIC_SITE_URL` | Public | Yes | Canonical production URL (e.g. `https://threadandstitch.lk`), used for `robots.txt`, `sitemap.xml`, canonical links, and Open Graph metadata. |

### Additional Recommended Variables (see `.env.example`)
- `NEXT_PUBLIC_BRAND_NAME`: `"Thread & Stitch"`
- `NEXT_PUBLIC_WHATSAPP_NUMBER`: `94741134881` (Sri Lanka `0741134881` in international format without `+`)
- `NEXT_PUBLIC_CURRENCY`: `LKR`
- `MEDIA_STORAGE_DRIVER`: `local` (writes uploaded assets to `public/uploads/`, served dynamically via `/api/uploads/[filename]`)
- Optional future integrations defined in `.env.example`: `ORDER_NOTIFY_EMAIL`, `SMTP_*`, `UPLOAD_STORAGE_URL`, `UPLOAD_TOKEN`, and PayHere (`NEXT_PUBLIC_PAYHERE_MERCHANT_ID`, `PAYHERE_MERCHANT_SECRET`, `PAYHERE_SANDBOX`).

---

## 3. Hosting Architecture & Persistence Note

- **GitHub + Vercel (or a Node.js host) is required** for live `/admin` CMS authentication (`/api/admin/*`), CMS API routes (`/api/cms/*`), inquiry submissions (`/api/inquiries`), and dynamic media serving via `/api/uploads/[filename]`.
- **GitHub Pages alone is static-only** and cannot run Next.js server-side Route Handlers, middleware/cookie session checks, or `/admin` CMS mutations.
- **Filesystem Persistence Note:**
  - The current CMS (`src/lib/cms.ts`), inquiry store (`src/lib/inquiries.ts`), and media uploader (`src/app/api/cms/media/route.ts` + `src/app/api/uploads/[filename]/route.ts`) read and write JSON/files under `data/` and `public/uploads/`.
  - On a **Node.js host / VPS / container with a persistent disk**, `data/cms.json`, `data/inquiries.json`, and `public/uploads/` persist across requests and restarts.
  - On **Vercel serverless**, the storefront, SSR pages, and `/admin` routes run out of the box, but local disk writes to `data/` and `public/uploads/` are ephemeral across deployments/cold instances; for persistent production CMS edits on Vercel, pair with external object/DB storage (e.g., Vercel Blob / S3 + Postgres) or manage content updates via Git commits + redeploy.

---

## 4. Repository Tracking & `.gitignore` Policy

Verified `.gitignore` rules for `H:\web developments\tshrits`:

- **Ignored (never committed):**
  - `node_modules/`, `.pnp`, `.yarn/`
  - `.next/`, `out/`, `dist/`, `build/`, `.vercel/`, `.turbo/`, `*.tsbuildinfo`, `next-env.d.ts`
  - `.env`, `.env.*` (except `!.env.example`), `*.pem`, `*.key`
  - Test & coverage artifacts: `coverage/`, `.nyc_output/`, `playwright-report/`, `test-results/`
  - Debug logs (`*.log`) and OS/editor files (`.DS_Store`, `Thumbs.db`, `.vscode/*`, `.idea/`)
- **Tracked in Git:**
  - `src/` (application pages, components, API routes, and lib modules)
  - `public/images/` (all storefront static imagery & brand assets)
  - `public/uploads/.gitkeep` (preserves the upload directory)
  - `data/` (`cms.json`, `catalog.json`, `contracts.ts`, `inquiries.json`)
  - `docs/` (specs, seed content, QA report, and this DevOps runbook)
  - `.env.example`, `package.json`, `package-lock.json`, `next.config.ts`, `tailwind.config.ts`, `tsconfig.json`, `.eslintrc.json`, `postcss.config.mjs`

---

## 5. Git Remote & Release Workflow

If no `origin` remote is attached yet, connect your GitHub repository and push `main`:
```bash
git remote add origin <your-github-repo-url>
git push -u origin main
```

Once connected to Vercel (importing the GitHub repository):
1. Set the four required environment variables (`ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `NEXT_PUBLIC_SITE_URL`) in **Project Settings → Environment Variables**.
2. Leave the default Next.js build settings (`npm run build` / `.next`).
3. Every push to `main` triggers an automated production deployment.
