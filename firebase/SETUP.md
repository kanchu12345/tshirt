# Thread & Stitch — Firebase Setup Guide (GitHub Pages + Live /admin)

This guide walks you through connecting **Firebase** (Authentication + Cloud Firestore) to your static **Thread & Stitch** website so you can log in to `/admin`, edit text/products/banners live, upload images, and view customer quotes and orders—all hosted free on **GitHub Pages** (`Spark` free plan, zero Node.js server required).

---

## Step 1: Create a Firebase Project (Free Spark Plan)

1. Go to [https://console.firebase.google.com/](https://console.firebase.google.com/) and sign in with your Google account.
2. Click **Create a project** (or **Add project**).
3. Enter a project name such as `thread-and-stitch-lk`.
4. You may disable Google Analytics (not required) and click **Create project**.
5. Wait a few seconds until **Your new project is ready**, then click **Continue**.

---

## Step 2: Register a Web App & Copy `FIREBASE_CONFIG`

1. On the Firebase Project Overview screen, click the **`</>` (Web)** icon.
2. Give the app a nickname (e.g., `Thread and Stitch Web`).
3. Leave **Firebase Hosting** unchecked (we are deploying on GitHub Pages) and click **Register app**.
4. You will see a `firebaseConfig` JavaScript object looking like:
   ```js
   const firebaseConfig = {
     apiKey: "AIzaSy...",
     authDomain: "thread-and-stitch-lk.firebaseapp.com",
     projectId: "thread-and-stitch-lk",
     storageBucket: "thread-and-stitch-lk.firebasestorage.app",
     messagingSenderId: "1234567890",
     appId: "1:1234567890:web:abcdef123456"
   };
   ```
5. Open `assets/js/firebase-config.js` in your repository and replace the placeholder values inside `export const FIREBASE_CONFIG = { ... };` with your real values.
6. Click **Continue to console**.

---

## Step 3: Enable Email/Password Admin Login

1. In the left sidebar, go to **Build -> Authentication** and click **Get started**.
2. Open the **Sign-in method** tab, click **Email/Password**, toggle **Enable** on, and click **Save**.
3. Open the **Users** tab and click **Add user**:
   - **Email:** `admin@threadandstitch.lk` (or your preferred admin email)
   - **Password:** Choose a strong password (save it securely).
   > **Important:** If you use a different email than `admin@threadandstitch.lk`, update the email list in BOTH:
   > - `assets/js/firebase-config.js` (`FIREBASE_OPTIONS.adminEmails`)
   > - `firebase/firestore.rules` (`isAdmin()`)
   > - `firebase/storage.rules` (`isAdmin()`, if using Storage)
4. In **Authentication -> Settings -> Authorized domains**, click **Add domain** and add:
   - Your GitHub Pages domain: `<your-github-username>.github.io`
   - Your custom domain (if using `CNAME`): e.g. `threadandstitch.lk`
   (`localhost` and `127.0.0.1` are already authorized by default for local testing.)

---

## Step 4: Create the Cloud Firestore Database

1. In the left sidebar, go to **Build -> Firestore Database** and click **Create database**.
2. Choose **Start in production mode** and click **Next**.
3. Select a location close to Sri Lanka, such as **`asia-south1` (Mumbai)** or **`asia-southeast1` (Singapore)**, then click **Enable**.

---

## Step 5: Publish `firestore.rules`

1. Inside **Firestore Database**, click the **Rules** tab at the top.
2. Open `firebase/firestore.rules` from this repository, copy its entire contents, and paste them into the Firebase Console Rules editor (replacing the default rules).
3. Double-check that your admin email from Step 3 is inside the `request.auth.token.email in [...]` list.
4. Click **Publish**.

---

## Step 6: Seed Firestore from `data/cms.json` (1 Click)

1. Commit and push your updated `assets/js/firebase-config.js` to GitHub (`main` branch), and wait ~30 seconds for GitHub Pages to publish (or run a local static server).
2. Open **`admin/login.html`** in your browser and sign in with the Email & Password created in Step 3.
3. On the Admin Dashboard (`admin/index.html`), click **"Seed Firestore from data/cms.json"** in the top banner / Overview panel.
4. Wait a few seconds until all 5 CMS documents (`cms/site`, `cms/home`, `cms/catalog`, `cms/content`, `cms/pages`) and all 70 seeded `media/` documents finish importing.
5. Reload your storefront (`index.html`) — it is now running live from Cloud Firestore!

> **Note:** Before Firestore is seeded (or if `FIREBASE_CONFIG` still has placeholders), the storefront automatically falls back to `./data/cms.json` so your site is never blank.

---

## Step 7: Image Uploads (Free Spark Tier vs. Optional Storage)

### Default Mode (Firebase Spark Free Plan — No Billing Card Needed)
- By default, `FIREBASE_OPTIONS.enableStorageUpload` in `assets/js/firebase-config.js` is `false`.
- When you upload an image in `/admin` -> **Media**, the browser automatically resizes and compresses it to a fast WebP/JPEG (`<= 250 KB`) and stores it inside Firestore's `media/{assetId}` collection.
- You can also register external image URLs (`https://...`) at any time.

### Optional Mode: Firebase Storage (If You Enable Storage / Blaze Plan)
1. In Firebase Console -> **Build -> Storage**, click **Get started** and set up your bucket.
2. Open the **Rules** tab in Storage and paste the contents of `firebase/storage.rules`, then click **Publish**.
3. In `assets/js/firebase-config.js`, change `enableStorageUpload: false` to `enableStorageUpload: true`.

---

## Troubleshooting

- **`auth/unauthorized-domain` on login:** Make sure `<your-github-username>.github.io` (and any custom domain) is added under **Authentication -> Settings -> Authorized domains**.
- **`permission-denied` when saving in `/admin`:** Verify that the email you signed in with matches the email in `firebase/firestore.rules` AND `FIREBASE_OPTIONS.adminEmails`, and that you clicked **Publish** on the rules.
- **Storefront shows default content after editing:** Check that `cms/site` exists in Firestore Console -> **Firestore Database -> Data**, and verify `FIREBASE_CONFIG` in `assets/js/firebase-config.js` does not start with `REPLACE_WITH_`.
