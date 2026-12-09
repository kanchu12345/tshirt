/**
 * Thread & Stitch — Firebase & Backend Mode Configuration
 *
 * Uses official Firebase v10 Modular SDK via gstatic CDN (zero build step).
 * Replace FIREBASE_CONFIG placeholders with your Firebase Web App values
 * from Firebase Console -> Project Settings -> Your apps.
 */

export const FIREBASE_SDK_VERSION = "10.14.1";

const FIREBASE_CDN_BASE = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;

/**
 * Backend routing mode:
 * - "auto"     : Uses Firebase if FIREBASE_CONFIG is filled in, otherwise falls back to ./data/cms.json
 * - "firebase" : Forces Firebase Firestore / Auth (falls back to ./data/cms.json only on read failure)
 * - "php"      : Routes reads/writes/uploads/auth to ./php/*.php (for cPanel/XAMPP hosting only)
 * - "static"   : Read-only static mode using ./data/cms.json
 */
export const BACKEND_MODE = "auto";

export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDzZPg60YpOZiNv6ZM5gp6fVZEFpBZlTrg",
  authDomain: "tshits-d968d.firebaseapp.com",
  projectId: "tshits-d968d",
  storageBucket: "tshits-d968d.firebasestorage.app",
  messagingSenderId: "400519016010",
  appId: "1:400519016010:web:af11c54217ec9cf05b80b3",
  measurementId: "G-9KY3P3TPFV"
};

export const FIREBASE_OPTIONS = {
  // Primary media host: Cloudinary unsigned direct browser upload.
  // When cloudinaryCloudName + cloudinaryUploadPreset are set, cms-client uploads
  // directly to Cloudinary and saves the secure_url in Firestore `media/{id}`.
  cloudinaryCloudName: "qmukrbh6",
  cloudinaryUploadPreset: "tshirts",
  cloudinaryFolder: "thread-and-stitch",

  // Secondary optional host: set true only if Firebase Storage bucket is enabled.
  // When false (default) and Cloudinary fails/is unconfigured, cms-client falls back
  // to <= 250 KB WebP/JPEG Data-URLs inside Firestore's `media` collection (Spark free-tier safe).
  enableStorageUpload: false,

  // Client-side UI hint for allowed admin emails.
  // Empty array permits any authenticated Firebase Auth user in project `tshits-d968d`.
  // Authoritative enforcement lives server-side in firebase/firestore.rules and storage.rules.
  adminEmails: []
};

let _appPromise = null;
let _authSdkPromise = null;
let _firestoreSdkPromise = null;
let _firestoreDb = null;
let _storageSdkPromise = null;

/**
 * Returns true when FIREBASE_CONFIG has been populated with real project values.
 */
export function isFirebaseConfigured() {
  return Boolean(
    FIREBASE_CONFIG &&
      typeof FIREBASE_CONFIG.apiKey === "string" &&
      FIREBASE_CONFIG.apiKey.trim() !== "" &&
      !FIREBASE_CONFIG.apiKey.startsWith("REPLACE_WITH_") &&
      typeof FIREBASE_CONFIG.projectId === "string" &&
      FIREBASE_CONFIG.projectId.trim() !== "" &&
      !FIREBASE_CONFIG.projectId.startsWith("REPLACE_WITH_") &&
      typeof FIREBASE_CONFIG.appId === "string" &&
      FIREBASE_CONFIG.appId.trim() !== "" &&
      !FIREBASE_CONFIG.appId.startsWith("REPLACE_WITH_")
  );
}

/**
 * Resolves the active backend mode ("firebase" | "php" | "static").
 */
export function getEffectiveBackendMode() {
  if (BACKEND_MODE === "php") return "php";
  if (BACKEND_MODE === "static") return "static";
  if (BACKEND_MODE === "firebase") {
    return isFirebaseConfigured() ? "firebase" : "static";
  }
  // "auto"
  return isFirebaseConfigured() ? "firebase" : "static";
}

/**
 * Client-side convenience check against FIREBASE_OPTIONS.adminEmails.
 * Empty allowlist permits any authenticated Firebase user (rules still enforce server-side).
 */
export function isAdminEmailAllowed(email) {
  const allowlist = Array.isArray(FIREBASE_OPTIONS.adminEmails)
    ? FIREBASE_OPTIONS.adminEmails.map((e) => String(e).trim().toLowerCase()).filter(Boolean)
    : [];
  if (allowlist.length === 0) return true;
  if (!email || typeof email !== "string") return false;
  return allowlist.includes(email.trim().toLowerCase());
}

/**
 * Lazily loads the Firebase App SDK module and initializes the singleton FirebaseApp.
 */
export async function getFirebaseApp() {
  if (!isFirebaseConfigured()) {
    throw new Error(
      "Firebase is not configured yet. Update FIREBASE_CONFIG in assets/js/firebase-config.js."
    );
  }
  if (!_appPromise) {
    _appPromise = import(`${FIREBASE_CDN_BASE}/firebase-app.js`).then((sdk) => {
      const existing = sdk.getApps();
      if (existing && existing.length > 0) {
        return sdk.getApp();
      }
      return sdk.initializeApp(FIREBASE_CONFIG);
    });
  }
  return _appPromise;
}

/**
 * Lazily loads the Firebase Auth CDN module.
 */
export async function loadFirebaseAuthSdk() {
  if (!_authSdkPromise) {
    _authSdkPromise = import(`${FIREBASE_CDN_BASE}/firebase-auth.js`);
  }
  return _authSdkPromise;
}

/**
 * Lazily loads the Firebase Firestore CDN module.
 */
export async function loadFirebaseFirestoreSdk() {
  if (!_firestoreSdkPromise) {
    _firestoreSdkPromise = import(`${FIREBASE_CDN_BASE}/firebase-firestore.js`);
  }
  return _firestoreSdkPromise;
}

/**
 * Lazily loads the Firebase Storage CDN module.
 */
export async function loadFirebaseStorageSdk() {
  if (!_storageSdkPromise) {
    _storageSdkPromise = import(`${FIREBASE_CDN_BASE}/firebase-storage.js`);
  }
  return _storageSdkPromise;
}

/**
 * Returns the singleton Firebase Auth instance.
 */
export async function getFirebaseAuth() {
  const [app, sdk] = await Promise.all([getFirebaseApp(), loadFirebaseAuthSdk()]);
  return sdk.getAuth(app);
}

/**
 * Returns the singleton Cloud Firestore instance.
 */
export const FIRESTORE_DATABASE_ID = "default";

export async function getFirestoreDb() {
  if (_firestoreDb) return _firestoreDb;
  const [app, sdk] = await Promise.all([getFirebaseApp(), loadFirebaseFirestoreSdk()]);
  try {
    _firestoreDb = sdk.initializeFirestore(
      app,
      { experimentalAutoDetectLongPolling: true },
      FIRESTORE_DATABASE_ID
    );
  } catch {
    _firestoreDb = sdk.getFirestore(app, FIRESTORE_DATABASE_ID);
  }
  return _firestoreDb;
}

/**
 * Alias for getFirestoreDb() for convenience.
 */
export const getFirebaseFirestore = getFirestoreDb;

/**
 * Returns the singleton Firebase Storage instance.
 */
export async function getFirebaseStorage() {
  const [app, sdk] = await Promise.all([getFirebaseApp(), loadFirebaseStorageSdk()]);
  return sdk.getStorage(app);
}
