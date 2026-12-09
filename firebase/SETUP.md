# Thread & Stitch — Firebase & Cloudinary Setup Guide (GitHub Pages + Live `/admin`)

Your **Thread & Stitch** static storefront and `/admin` CMS Studio are pre-wired for:

- **GitHub Repository:** `https://github.com/kanchu12345/tshirt`
- **Live Storefront URL:** `https://kanchu12345.github.io/tshirt/`
- **Live Admin CMS Studio URL:** `https://kanchu12345.github.io/tshirt/admin/login.html`
- **Firebase Project ID:** `tshits-d968d` (pre-configured in `assets/js/firebase-config.js`)
- **Cloudinary Media Uploads:** Cloud Name `qmukrbh6` / Unsigned Upload Preset `tshirts` / Folder `thread-and-stitch` (pre-configured in `assets/js/firebase-config.js`)

Because this site is pure zero-build HTML5 + CSS + ES2022 JS, it hosts free on **GitHub Pages** and runs on the **Firebase Spark free tier** (no Node.js server and no Firebase Storage billing card required).

---

## 3-Minute Firebase Console Checklist (`tshits-d968d`)

Open the Firebase Console for project **`tshits-d968d`**:
[https://console.firebase.google.com/project/tshits-d968d/overview](https://console.firebase.google.com/project/tshits-d968d/overview)

### 1. Enable Email/Password Admin Login & Authorize GitHub Pages Domain
1. Go to **Build -> Authentication** (click **Get started** if not initialized yet).
2. Open the **Sign-in method** tab, select **Email/Password**, toggle **Enable** on, and click **Save**.
3. Open the **Users** tab and click **Add user** to create your admin login email and strong password (save these securely).
4. Open **Authentication -> Settings -> Authorized domains**, click **Add domain**, and add:
   - `kanchu12345.github.io`
   - *(Optional later)* Your custom domain (e.g. `threadandstitch.lk` and `www.threadandstitch.lk`)
   - *(Note: `localhost` and `127.0.0.1` are already authorized by default for local testing.)*

### 2. Publish Cloud Firestore Security Rules
1. Go to **Build -> Firestore Database**. If the database is not created yet, click **Create database**, choose **Start in production mode**, select **`asia-south1` (Mumbai)** or **`asia-southeast1` (Singapore)**, and click **Enable**.
2. Click the **Rules** tab at the top of Firestore Database.
3. Copy the entire contents of `firebase/firestore.rules` from this repository and paste it into the Rules editor (replacing the default rules):
   - Public storefront visitors can **read** `cms/*` and `media/*`, and **create** validated customer submissions in `inquiries/*`.
   - Only signed-in Firebase Authentication users in project `tshits-d968d` can **write** CMS content/media or **read/update/delete** inquiries.
   - *(Optional tightening: If you ever enable public user accounts in this project, restrict `isAdmin()` in `firebase/firestore.rules` and `FIREBASE_OPTIONS.adminEmails` in `assets/js/firebase-config.js` to your specific admin email address.)*
4. Click **Publish**.

### 3. Sign In & Seed Firestore Once (1 Click)
1. Open **`https://kanchu12345.github.io/tshirt/admin/login.html`** in your browser.
2. Sign in with the admin Email & Password you created in Step 1.
3. In the Admin Dashboard (`admin/index.html`), click **"Seed / Reset Firestore from data/cms.json"** once.
4. Wait a few seconds while all 5 CMS documents (`cms/site`, `cms/home`, `cms/catalog`, `cms/content`, `cms/pages`) and the seeded `media/` library finish importing.
5. Reload **`https://kanchu12345.github.io/tshirt/`** — 100% of storefront text, categories, products, color variants, banners, FAQs, testimonials, and images can now be added, edited, updated, and deleted live from `/admin`!

> **Automatic Fallback Safety:** Before Firestore is seeded (or if the visitor is temporarily offline), the storefront automatically falls back to `./data/cms.json` so your storefront never renders blank.

---

## Image Uploads (Cloudinary Primary + Spark Free-Tier Fallback)

Image uploads in `/admin` -> **Media** (and inside product/banner pickers) work automatically out of the box:

1. **Primary Host — Cloudinary Direct Browser Upload (`qmukrbh6` / preset `tshirts`):**
   - Configured in `assets/js/firebase-config.js` (`cloudinaryCloudName: "qmukrbh6"`, `cloudinaryUploadPreset: "tshirts"`, `cloudinaryFolder: "thread-and-stitch"`).
   - Uploads go directly from the admin browser to Cloudinary and save the resulting `secure_url` into Firestore `media/{id}`.
   - Make sure the unsigned upload preset named `tshirts` exists and is set to **Unsigned** in your Cloudinary Dashboard (`Settings -> Upload -> Upload presets`).
2. **Automatic Free-Tier Fallback (No Billing Card Needed):**
   - If Cloudinary is unavailable, `assets/js/admin/admin-media.js` automatically compresses uploads client-side into WebP/JPEG (`<= 250 KB`) and stores them in Firestore `media/{id}` (`sourceType: "data_url"`).
3. **External URLs:**
   - You can also paste any `https://...` image URL directly into `/admin` -> **Media**.
4. **Optional Firebase Storage:**
   - Leave `enableStorageUpload: false` unless you upgrade `tshits-d968d` to Blaze and publish `firebase/storage.rules`.

---

## Troubleshooting

- **`auth/unauthorized-domain` on login:** Confirm `kanchu12345.github.io` (and any custom domain) is added under **Authentication -> Settings -> Authorized domains** in `tshits-d968d`.
- **`permission-denied` when seeding or saving in `/admin`:** Confirm you pasted `firebase/firestore.rules` into **Firestore Database -> Rules** and clicked **Publish**, and that you are signed in via Email/Password Auth.
- **Storefront shows default seed data after saving edits:** Verify `cms/site` appears under **Firestore Database -> Data** and hard-refresh the storefront (`Ctrl + Shift + R`).
- **Cloudinary upload fails:** Confirm upload preset `tshirts` on cloud `qmukrbh6` is set to **Unsigned**; the admin uploader will automatically fall back to Spark-safe compressed Firestore storage in the meantime.
