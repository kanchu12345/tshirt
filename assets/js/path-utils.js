/**
 * Thread & Stitch — Relative Path & Legacy Route Utilities
 *
 * Keeps all links and media URLs working across:
 * - Custom root domains (https://threadandstitch.lk/)
 * - GitHub Pages project subpaths (https://<user>.github.io/<repo>/)
 * - Nested admin pages (admin/index.html, admin/login.html)
 */

const ADMIN_TABS = new Set([
  "overview",
  "settings",
  "navigation",
  "home",
  "catalog",
  "pages",
  "content",
  "media"
]);

const EXTERNAL_SCHEME_REGEX = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

function normalizeRootPrefix(raw) {
  if (!raw || typeof raw !== "string") return "./";
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "." || trimmed === "./") return "./";
  if (trimmed === ".." || trimmed === "../") return "../";
  return trimmed.endsWith("/") ? trimmed : `${trimmed}/`;
}

/**
 * Computes the relative prefix to the site root ("./" for root pages, "../" for admin/*).
 * Reads `<meta name="app-root" content="...">` when present, otherwise inspects location.pathname.
 */
export function getAppRoot() {
  if (typeof document !== "undefined" && document.head) {
    const meta = document.head.querySelector('meta[name="app-root"]');
    if (meta) {
      const content = meta.getAttribute("content");
      if (content !== null && content.trim() !== "") {
        return normalizeRootPrefix(content);
      }
    }
  }

  if (typeof window !== "undefined" && window.location && typeof window.location.pathname === "string") {
    const pathname = window.location.pathname;
    if (/\/admin(?:\/|$)/i.test(pathname)) {
      return "../";
    }
  }

  return "./";
}

/**
 * Resolves a root-relative file path (e.g., "data/cms.json" or "./data/cms.json")
 * against getAppRoot().
 */
export function resolvePath(relativePath) {
  if (!relativePath || typeof relativePath !== "string") return getAppRoot();
  const root = getAppRoot();
  const cleaned = relativePath.trim().replace(/^\.\//, "").replace(/^\/+/, "");
  return `${root}${cleaned}`;
}

/**
 * Translates legacy Next.js root-relative routes (from data/cms.json or Firestore)
 * into relative static `.html` URLs with query parameters and hashes preserved.
 *
 * Examples:
 * - "/" -> "./index.html"
 * - "/shop" -> "./shop.html"
 * - "/shop/t-shirts?style=oversized" -> "./shop.html?category=t-shirts&style=oversized"
 * - "/products/classic-180gsm-crew" -> "./product.html?slug=classic-180gsm-crew"
 * - "/custom-orders" -> "./custom-orders.html"
 * - "/admin" -> "./admin/index.html"
 * - "/admin/login" -> "./admin/login.html"
 * - "https://..." / "mailto:..." / "tel:..." -> unchanged
 */
export function resolveRouteHref(href) {
  if (!href || typeof href !== "string") return "#";
  const trimmed = href.trim();
  if (!trimmed || trimmed === "#") return "#";
  if (trimmed.startsWith("#")) return trimmed;

  if (EXTERNAL_SCHEME_REGEX.test(trimmed)) {
    return trimmed;
  }

  const root = getAppRoot();

  // Separate hash and query string cleanly
  const hashIndex = trimmed.indexOf("#");
  const hashPart = hashIndex >= 0 ? trimmed.slice(hashIndex) : "";
  const withoutHash = hashIndex >= 0 ? trimmed.slice(0, hashIndex) : trimmed;

  const queryIndex = withoutHash.indexOf("?");
  const rawPath = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash;
  const rawQuery = queryIndex >= 0 ? withoutHash.slice(queryIndex + 1) : "";

  const params = new URLSearchParams(rawQuery);
  const normalizedPath = rawPath.replace(/^\.\//, "/").replace(/\/+$/, "") || "/";

  // Already pointing to an .html target
  if (/\.html$/i.test(normalizedPath)) {
    const target = normalizedPath.replace(/^\/+/, "");
    const qs = params.toString();
    return `${root}${target}${qs ? `?${qs}` : ""}${hashPart}`;
  }

  if (normalizedPath === "/") {
    const qs = params.toString();
    return `${root}index.html${qs ? `?${qs}` : ""}${hashPart}`;
  }

  if (normalizedPath === "/shop") {
    const qs = params.toString();
    return `${root}shop.html${qs ? `?${qs}` : ""}${hashPart}`;
  }

  if (normalizedPath.startsWith("/shop/")) {
    const slug = decodeURIComponent(normalizedPath.slice("/shop/".length));
    if (slug && !params.has("category")) {
      const merged = new URLSearchParams();
      merged.set("category", slug);
      params.forEach((value, key) => {
        merged.append(key, value);
      });
      return `${root}shop.html?${merged.toString()}${hashPart}`;
    }
    const qs = params.toString();
    return `${root}shop.html${qs ? `?${qs}` : ""}${hashPart}`;
  }

  if (normalizedPath === "/products") {
    const qs = params.toString();
    return `${root}shop.html${qs ? `?${qs}` : ""}${hashPart}`;
  }

  if (normalizedPath.startsWith("/products/")) {
    const slug = decodeURIComponent(normalizedPath.slice("/products/".length));
    if (slug && !params.has("slug")) {
      const merged = new URLSearchParams();
      merged.set("slug", slug);
      params.forEach((value, key) => {
        merged.append(key, value);
      });
      return `${root}product.html?${merged.toString()}${hashPart}`;
    }
    const qs = params.toString();
    return `${root}product.html${qs ? `?${qs}` : ""}${hashPart}`;
  }

  if (normalizedPath === "/admin" || normalizedPath === "/admin/index") {
    const qs = params.toString();
    return `${root}admin/index.html${qs ? `?${qs}` : ""}${hashPart}`;
  }

  if (normalizedPath === "/admin/login") {
    const qs = params.toString();
    return `${root}admin/login.html${qs ? `?${qs}` : ""}${hashPart}`;
  }

  if (normalizedPath.startsWith("/admin/")) {
    const sub = normalizedPath.slice("/admin/".length);
    const qs = params.toString();
    if (ADMIN_TABS.has(sub)) {
      const effectiveHash = hashPart || `#${sub}`;
      return `${root}admin/index.html${qs ? `?${qs}` : ""}${effectiveHash}`;
    }
    return `${root}admin/${sub}.html${qs ? `?${qs}` : ""}${hashPart}`;
  }

  // Generic single or nested page route: /about -> ./about.html
  const cleanPage = normalizedPath.replace(/^\/+/, "");
  const qs = params.toString();
  return `${root}${cleanPage}.html${qs ? `?${qs}` : ""}${hashPart}`;
}

/**
 * Resolves asset/image URLs across root pages and /admin/ pages:
 * - "/images/..."  -> "${root}assets/images/..."
 * - "/assets/..."  -> "${root}assets/..."
 * - "/uploads/..." -> "${root}assets/uploads/..."
 * - "./assets/..." -> "${root}assets/..."
 * - "data:...", "blob:...", "http://...", "https://..." -> unchanged
 */
export function resolveAssetUrl(url) {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";

  if (EXTERNAL_SCHEME_REGEX.test(trimmed)) {
    return trimmed;
  }

  const root = getAppRoot();

  if (trimmed.startsWith("/images/")) {
    return `${root}assets/images/${trimmed.slice("/images/".length)}`;
  }
  if (trimmed.startsWith("./images/")) {
    return `${root}assets/images/${trimmed.slice("./images/".length)}`;
  }
  if (trimmed.startsWith("images/")) {
    return `${root}assets/images/${trimmed.slice("images/".length)}`;
  }

  if (trimmed.startsWith("/assets/")) {
    return `${root}assets/${trimmed.slice("/assets/".length)}`;
  }
  if (trimmed.startsWith("./assets/")) {
    return `${root}assets/${trimmed.slice("./assets/".length)}`;
  }
  if (trimmed.startsWith("assets/")) {
    return `${root}assets/${trimmed.slice("assets/".length)}`;
  }

  if (trimmed.startsWith("/uploads/")) {
    return `${root}assets/uploads/${trimmed.slice("/uploads/".length)}`;
  }
  if (trimmed.startsWith("/api/uploads/")) {
    return `${root}assets/uploads/${trimmed.slice("/api/uploads/".length)}`;
  }

  if (trimmed.startsWith("/")) {
    return `${root}${trimmed.slice(1)}`;
  }

  return trimmed;
}

/**
 * Convenience helper to read a query string parameter from window.location.search.
 */
export function getQueryParam(name, searchString) {
  const raw =
    typeof searchString === "string"
      ? searchString
      : typeof window !== "undefined" && window.location
      ? window.location.search
      : "";
  const params = new URLSearchParams(raw);
  return params.get(name);
}
