# Thread & Stitch — DevOps & Deployment Runbook (Static HTML + Firebase + GitHub Pages)

- **Project:** Thread & Stitch (Corporate & Custom Apparel Storefront + Admin CMS Studio)
- **Location:** Galwila Road, Homagama, Sri Lanka
- **Workspace:** `H:\web developments\tshrits`
- **Repository:** `https://github.com/kanchu12345/tshirt`
- **Live Storefront URL:** `https://kanchu12345.github.io/tshirt/`
- **Live Admin CMS Studio URL:** `https://kanchu12345.github.io/tshirt/admin/login.html`
- **Firebase Project:** `tshits-d968d` (Auth + Cloud Firestore)
- **Cloudinary Media:** Cloud `qmukrbh6` / Unsigned Preset `tshirts`
- **Design Credit:** Infinite Web Design (`https://infiniteweb.dev/`) | Contact: `074 113 4881`

---

## 1. Repository Branching & Architecture

| Branch | Purpose |
| :--- | :--- |
| `main` | **Production zero-build static site** (12 HTML5 pages, `/admin` CMS Studio, Business Bay CSS, ES2022 modular JS, Firebase `tshits-d968d`, Cloudinary `qmukrbh6`/`tshirts`, `data/cms.json`, and optional `php/` cPanel fallback). |
| `nextjs-archive` | **Preserved Next.js 15 baseline** (full pre-migration Next.js commit history through `8cc7647`, including baseline `e78112b`). |

### Key Architectural Guarantees
- **Zero Build Step:** No Node.js, npm, Webpack, or Next.js build required.
- **Subpath-Safe Relative Routing:** All HTML pages use `<meta name="app-root" content="./">` (or `../` under `admin/`) and `assets/js/path-utils.js`, so every route and image works identically on `https://kanchu12345.github.io/tshirt/`, localhost, cPanel subfolders, or a root custom domain (`https://threadandstitch.lk/`).
- **`.nojekyll` Enabled:** Repository root includes `.nojekyll` so GitHub Pages serves static assets directly without Jekyll processing.

---

## 2. Automated GitHub Pages Deployment

`.github/workflows/deploy.yml` runs automatically on every push to `main` (and via manual **Run workflow** dispatch) in ~20 seconds with zero Node/npm build step:

1. Checks out `main`.
2. Stages **only public static site files** into `_site/`:
   - `*.html` (all 12 storefront pages)
   - `admin/` (`login.html`, `index.html`)
   - `assets/` (`css/`, `js/`, `images/` including `tshirt-lk/`)
   - `data/cms.json`
   - `robots.txt`, `sitemap.xml`, `.nojekyll` (and `CNAME` if present)
3. Explicitly excludes `.git/`, `.github/`, `php/`, `firebase/`, `docs/`, and `assets/uploads/` from the published Pages artifact.
4. Deploys via `actions/configure-pages@v5` -> `actions/upload-pages-artifact@v3` -> `actions/deploy-pages@v4`.

### GitHub Repository Settings -> Pages
This repository works seamlessly under **either** GitHub Pages source mode:
- **Recommended — GitHub Actions:** `Settings -> Pages -> Build and deployment -> Source: GitHub Actions` (uses `.github/workflows/deploy.yml`, excludes `php/`, `firebase/`, and `docs/` from the public web root).
- **Alternative — Deploy from a branch:** `Settings -> Pages -> Source: Deploy from a branch -> Branch: main / (root)` (also works immediately thanks to `.nojekyll` and root `index.html`).

---

## 3. Firebase & Cloudinary Production Setup (3 Minutes)

Firebase (`tshits-d968d`) and Cloudinary (`qmukrbh6` / `tshirts`) are already configured in `assets/js/firebase-config.js`. Before first live CMS use, complete the 3-step Firebase Console checklist in [`firebase/SETUP.md`](../firebase/SETUP.md):

1. **Authentication -> Sign-in method:** Enable **Email/Password**, create your admin user under **Users -> Add user**, and add `kanchu12345.github.io` under **Authentication -> Settings -> Authorized domains**.
2. **Firestore Database -> Rules:** Paste `firebase/firestore.rules` and click **Publish**.
3. **Seed Once:** Sign into `https://kanchu12345.github.io/tshirt/admin/login.html` and click **"Seed / Reset Firestore from data/cms.json"**.

---

## 4. Custom Domain (`CNAME`) & DNS Setup (When Ready)

To connect a custom domain (for example `threadandstitch.lk`):

1. Add a `CNAME` file at the repository root containing only your domain (e.g. `threadandstitch.lk`), commit, and push to `main`.
2. Configure DNS at your domain registrar:
   - **Apex domain (`@`) `A` records** pointing to GitHub Pages:
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
   - **`www` `CNAME` record** pointing to `kanchu12345.github.io`.
3. In GitHub `Settings -> Pages`, verify the custom domain and enable **Enforce HTTPS**.
4. In Firebase Console (`tshits-d968d`) -> **Authentication -> Settings -> Authorized domains**, add `threadandstitch.lk` and `www.threadandstitch.lk`.
5. Update `robots.txt` (`Sitemap:` URL) and `sitemap.xml` (`<loc>` base URLs) from `https://kanchu12345.github.io/tshirt/` to `https://threadandstitch.lk/`.

---

## 5. Local Preview & Optional PHP / cPanel Portability

### Local Static Preview
Because ES modules (`<script type="module">`) require HTTP(S) rather than `file://`, preview locally with any static server:
```powershell
python -m http.server 8080
```
Then open `http://localhost:8080/` (storefront) and `http://localhost:8080/admin/login.html` (Admin CMS).

### Optional Shared / cPanel / XAMPP PHP Mode
GitHub Pages does not execute PHP. The `php/` directory (`config.php`, `cms.php`, `inquiries.php`, `upload.php`, `.htaccess`) is kept as an optional drop-in backend for Apache/cPanel hosting:
1. Upload the repository contents to `public_html/`.
2. Set a strong admin password hash in `php/config.php` and set `BACKEND_MODE = "php"` in `assets/js/firebase-config.js`.
3. Ensure `data/.htaccess` and `php/.htaccess` are active so `data/inquiries.json` and `php/config.php` cannot be read directly over HTTP.

---

## 6. `.gitignore` & Security Hygiene

- **Ignored (never committed):** `.env`, `.env*`, `*.pem`, `*.key`, `.firebase/`, `.runtimeconfig.json`, `node_modules/`, `.next/`, `out/`, `_site/`, `assets/uploads/*`, `php/uploads/*`, `data/inquiries.json`, `*.log`, OS/editor artifacts (`.DS_Store`, `Thumbs.db`, `.vscode/*`, `.idea/`).
- **Note on `assets/js/firebase-config.js`:** Firebase Web SDK `apiKey` and `projectId` are public client identifiers by design; access control is enforced server-side by `firebase/firestore.rules` and Firebase Authentication. Never commit service-account private keys or `.env.local` files.
