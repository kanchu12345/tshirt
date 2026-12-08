/**
 * Thread & Stitch — Admin Authentication & Route Guard
 *
 * Supports:
 * - Firebase Authentication (Email/Password)
 * - Optional PHP session auth when BACKEND_MODE === "php"
 */

import {
  getEffectiveBackendMode,
  getFirebaseAuth,
  isAdminEmailAllowed,
  isFirebaseConfigured,
  loadFirebaseAuthSdk
} from "../firebase-config.js";
import { resolvePath, resolveRouteHref } from "../path-utils.js";

function mapFirebaseUser(user) {
  if (!user) return null;
  return {
    uid: user.uid,
    email: user.email || "",
    displayName: user.displayName || user.email || "Admin",
    emailVerified: Boolean(user.emailVerified),
    mode: "firebase"
  };
}

function buildLoginRedirectUrl(loginPath = "login.html") {
  if (typeof window === "undefined") return loginPath;
  const currentHash = window.location.hash || "";
  const target = resolvePath(`admin/${loginPath.replace(/^\/+/, "")}`);
  if (!currentHash) return target;
  const sep = target.includes("?") ? "&" : "?";
  return `${target}${sep}next=${encodeURIComponent(currentHash.replace(/^#/, ""))}`;
}

async function checkPhpSession() {
  const res = await fetch(resolvePath("php/cms.php?auth=status"), {
    credentials: "same-origin",
    cache: "no-store"
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.ok || !json?.data?.authenticated) {
    return null;
  }
  return {
    uid: "php-admin",
    email: json.data.username || "admin",
    displayName: json.data.username || "Admin",
    emailVerified: true,
    mode: "php"
  };
}

/**
 * Resolves once with the currently authenticated admin user or null.
 */
export async function getCurrentAdminUser() {
  const mode = getEffectiveBackendMode();

  if (mode === "php") {
    try {
      return await checkPhpSession();
    } catch {
      return null;
    }
  }

  if (mode !== "firebase" || !isFirebaseConfigured()) {
    return null;
  }

  const [auth, sdk] = await Promise.all([getFirebaseAuth(), loadFirebaseAuthSdk()]);
  return new Promise((resolve) => {
    const unsubscribe = sdk.onAuthStateChanged(auth, (fbUser) => {
      unsubscribe();
      if (!fbUser) {
        resolve(null);
        return;
      }
      if (!isAdminEmailAllowed(fbUser.email)) {
        resolve(null);
        return;
      }
      resolve(mapFirebaseUser(fbUser));
    });
  });
}

/**
 * Subscribes to admin auth state changes. Returns an unsubscribe function.
 */
export async function subscribeAdminAuth(callback) {
  const mode = getEffectiveBackendMode();

  if (mode === "php") {
    const user = await getCurrentAdminUser();
    callback(user);
    return () => {};
  }

  if (mode !== "firebase" || !isFirebaseConfigured()) {
    callback(null);
    return () => {};
  }

  const [auth, sdk] = await Promise.all([getFirebaseAuth(), loadFirebaseAuthSdk()]);
  return sdk.onAuthStateChanged(auth, (fbUser) => {
    if (fbUser && isAdminEmailAllowed(fbUser.email)) {
      callback(mapFirebaseUser(fbUser));
    } else {
      callback(null);
    }
  });
}

/**
 * Signs in an admin using Firebase Email/Password or PHP session login.
 */
export async function signInAdmin(emailOrUsername, password) {
  const identifier = String(emailOrUsername || "").trim();
  const secret = String(password || "");
  if (!identifier || !secret) {
    throw new Error("Please enter both email/username and password.");
  }

  const mode = getEffectiveBackendMode();

  if (mode === "php") {
    const res = await fetch(resolvePath("php/cms.php?auth=login"), {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: identifier, password: secret })
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.ok) {
      throw new Error(json?.error?.message || "Invalid admin credentials.");
    }
    return {
      uid: "php-admin",
      email: json.data?.username || identifier,
      displayName: json.data?.username || identifier,
      emailVerified: true,
      mode: "php"
    };
  }

  if (mode !== "firebase") {
    throw new Error(
      "Firebase is not configured yet. Follow firebase/SETUP.md to add FIREBASE_CONFIG in assets/js/firebase-config.js."
    );
  }

  const [auth, sdk] = await Promise.all([getFirebaseAuth(), loadFirebaseAuthSdk()]);
  const credential = await sdk.signInWithEmailAndPassword(auth, identifier, secret);
  const user = credential.user;

  if (!isAdminEmailAllowed(user.email)) {
    await sdk.signOut(auth);
    throw new Error(
      `Account ${user.email || ""} is not in FIREBASE_OPTIONS.adminEmails.`
    );
  }

  return mapFirebaseUser(user);
}

/**
 * Signs out the active admin session.
 */
export async function signOutAdmin({ redirectToLogin = false } = {}) {
  const mode = getEffectiveBackendMode();

  if (mode === "php") {
    await fetch(resolvePath("php/cms.php?auth=logout"), {
      method: "POST",
      credentials: "same-origin"
    }).catch(() => undefined);
  } else if (mode === "firebase" && isFirebaseConfigured()) {
    const [auth, sdk] = await Promise.all([getFirebaseAuth(), loadFirebaseAuthSdk()]);
    await sdk.signOut(auth);
  }

  if (redirectToLogin && typeof window !== "undefined") {
    window.location.href = resolveRouteHref("/admin/login");
  }
}

/**
 * Route guard for admin/index.html.
 * Redirects unauthenticated visitors to admin/login.html unless `onUnauthenticated` handles it.
 */
export async function requireAdminAuth({
  loginPath = "login.html",
  onAuthenticated,
  onUnauthenticated
} = {}) {
  const user = await getCurrentAdminUser();
  if (!user) {
    if (typeof onUnauthenticated === "function") {
      onUnauthenticated();
      return null;
    }
    if (typeof window !== "undefined") {
      window.location.replace(buildLoginRedirectUrl(loginPath));
    }
    return null;
  }

  if (typeof onAuthenticated === "function") {
    await onAuthenticated(user);
  }
  return user;
}

/**
 * Redirects already-signed-in admins from admin/login.html to admin/index.html.
 */
export async function redirectIfAuthenticated(defaultTarget = "/admin") {
  const user = await getCurrentAdminUser();
  if (!user) return null;
  if (typeof window !== "undefined") {
    const params = new URLSearchParams(window.location.search || "");
    const nextTab = params.get("next");
    const dest = nextTab
      ? `${resolveRouteHref(defaultTarget)}#${encodeURIComponent(nextTab)}`
      : resolveRouteHref(defaultTarget);
    window.location.replace(dest);
  }
  return user;
}
