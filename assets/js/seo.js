/**
 * Thread & Stitch - Dynamic SEO Metadata & JSON-LD Structured Data Module
 *
 * Updates <title>, <meta name="description">, <link rel="canonical">,
 * OpenGraph, Twitter Card, author/robots tags, and Schema.org JSON-LD @graph
 * dynamically from the live CMS snapshot and active storefront route/query params.
 */

import { getAppRoot, getQueryParam, resolveAssetUrl } from "./path-utils.js";

export const DEFAULT_SITE_URL = "https://kanchu12345.github.io/tshirt";
export const DEFAULT_BRAND_NAME = "Thread & Stitch";
export const DEFAULT_AUTHOR_NAME = "Infinite Web Design";
export const DEFAULT_AUTHOR_URL = "https://infiniteweb.dev/";
export const DEFAULT_OG_IMAGE_PATH = "/images/brand/og-thread-and-stitch.jpg";

const NOINDEX_PAGES = new Set(["cart", "checkout", "admin", "admin-login"]);
const JSON_LD_ELEMENT_ID = "ts-seo-jsonld";

let lastAppliedSignature = "";

/**
 * Normalizes SEO copy and replaces Unicode em-dashes with ASCII hyphens.
 */
export function sanitizeSeoText(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/\s*\u2014\s*/g, " - ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Derives the canonical site base URL without a trailing slash.
 * Uses https://kanchu12345.github.io/tshirt on GitHub Pages (or default fallback),
 * and derives window.location.origin + base path dynamically in browser hosting.
 */
export function getSiteBaseUrl() {
  if (typeof window === "undefined" || !window.location) {
    return DEFAULT_SITE_URL;
  }

  const { protocol, hostname, href } = window.location;
  if (protocol !== "http:" && protocol !== "https:") {
    return DEFAULT_SITE_URL;
  }

  try {
    const resolvedBase = new URL(getAppRoot(), href).toString().replace(/\/+$/, "");
    if (hostname === "kanchu12345.github.io") {
      if (resolvedBase === "https://kanchu12345.github.io") {
        return DEFAULT_SITE_URL;
      }
      return resolvedBase;
    }
    return resolvedBase || DEFAULT_SITE_URL;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

/**
 * Resolves a relative CMS asset path (e.g., /images/...) into an absolute HTTP(S) URL
 * suitable for OpenGraph, Twitter Cards, and Schema.org JSON-LD.
 */
export function toAbsoluteAssetUrl(siteBaseUrl, maybeUrl) {
  if (!maybeUrl || typeof maybeUrl !== "string") return "";
  const trimmed = maybeUrl.trim();
  if (!trimmed) return "";

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  // Skip inline data/blob URLs for crawlers and social share tags
  if (/^(?:data|blob):/i.test(trimmed)) {
    return "";
  }

  const resolved = resolveAssetUrl(trimmed);
  if (!resolved) return "";
  if (/^https?:\/\//i.test(resolved)) return resolved;

  const cleanRel = resolved.replace(/^(?:\.\.\/|\.\/)+/, "").replace(/^\/+/, "");
  const cleanBase = String(siteBaseUrl || DEFAULT_SITE_URL).replace(/\/+$/, "");
  return `${cleanBase}/${cleanRel}`;
}

function detectActivePage(explicitPage) {
  if (explicitPage && typeof explicitPage === "string") {
    return explicitPage.trim().toLowerCase();
  }
  if (typeof document !== "undefined" && document.body?.dataset?.page) {
    return document.body.dataset.page.trim().toLowerCase();
  }
  if (typeof window !== "undefined" && window.location?.pathname) {
    const pathname = window.location.pathname.toLowerCase();
    if (pathname.includes("/admin/login")) return "admin-login";
    if (pathname.includes("/admin")) return "admin";
    const match = pathname.match(/\/([^/]+)\.html$/);
    if (match && match[1]) {
      return match[1] === "index" ? "home" : match[1];
    }
  }
  return "home";
}

function formatPageTitle(rawTitle, brandName) {
  const cleanBrand = sanitizeSeoText(brandName || DEFAULT_BRAND_NAME);
  const cleanRaw = sanitizeSeoText(rawTitle || cleanBrand);
  if (!cleanRaw) return cleanBrand;
  if (cleanRaw.toLowerCase().includes(cleanBrand.toLowerCase())) {
    return cleanRaw;
  }
  return `${cleanRaw} | ${cleanBrand}`;
}

function computePriceRange(products) {
  const prices = (Array.isArray(products) ? products : [])
    .filter((p) => p && p.isVisible !== false)
    .map((p) => Number(p.startingPriceLkr))
    .filter((n) => Number.isFinite(n) && n > 0);

  if (!prices.length) return "LKR 890 - LKR 4,650";
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return `LKR ${min.toLocaleString("en-US")} - LKR ${max.toLocaleString("en-US")}`;
}

function buildOrganizationAndWebsiteNodes(cms, siteBaseUrl, defaults) {
  const s = cms?.siteSettings || {};
  const homeUrl = `${siteBaseUrl}/`;
  const logoUrl =
    toAbsoluteAssetUrl(siteBaseUrl, s.logoImageUrl || "/images/brand/thread-and-stitch-logo.png") ||
    defaults.defaultOgImage;
  const socialLinks = s.socialLinks || {};
  const sameAs = [socialLinks.facebook, socialLinks.instagram, socialLinks.whatsapp]
    .map((url) => (typeof url === "string" ? url.trim() : ""))
    .filter((url) => /^https?:\/\//i.test(url));

  const creatorNode = {
    "@type": "Organization",
    name: defaults.authorName,
    url: defaults.authorUrl
  };

  const organizationNode = {
    "@type": ["ClothingStore", "LocalBusiness", "Organization"],
    "@id": `${siteBaseUrl}/#organization`,
    name: defaults.brandName,
    url: homeUrl,
    description: sanitizeSeoText(s.footerDescription || defaults.defaultDescription),
    logo: logoUrl,
    image: defaults.defaultOgImage,
    telephone: sanitizeSeoText(s.phone || "+94 74 113 4881"),
    email: sanitizeSeoText(s.email || "hello@threadandstitch.lk"),
    priceRange: computePriceRange(cms?.products),
    currenciesAccepted: sanitizeSeoText(s.currency || "LKR"),
    openingHours: "Mo-Sa 09:00-18:30",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Galwila Road",
      addressLocality: sanitizeSeoText(s.city || "Homagama"),
      addressRegion: sanitizeSeoText(s.province || "Western Province"),
      addressCountry: "LK"
    },
    areaServed: {
      "@type": "Country",
      name: sanitizeSeoText(s.country || "Sri Lanka")
    },
    ...(sameAs.length ? { sameAs } : {}),
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: sanitizeSeoText(s.phone || "+94 74 113 4881"),
        contactType: "customer service",
        areaServed: "LK",
        availableLanguage: ["en", "si"]
      }
    ],
    creator: creatorNode
  };

  const websiteNode = {
    "@type": "WebSite",
    "@id": `${siteBaseUrl}/#website`,
    url: homeUrl,
    name: defaults.brandName,
    description: defaults.defaultDescription,
    inLanguage: "en-LK",
    publisher: { "@id": `${siteBaseUrl}/#organization` },
    creator: creatorNode,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteBaseUrl}/shop.html?q={search_term_string}`
      },
      "query-input": "required name=search_term_string"
    }
  };

  return [organizationNode, websiteNode];
}

function buildBreadcrumbNode(items) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: sanitizeSeoText(item.name),
      item: item.url
    }))
  };
}

function buildFaqNode(faqs, canonicalUrl) {
  const sorted = [...(Array.isArray(faqs) ? faqs : [])]
    .filter((f) => f && f.question && f.answer)
    .sort((a, b) => (Number(a.displayOrder) || 999) - (Number(b.displayOrder) || 999));

  if (!sorted.length) return null;

  return {
    "@type": "FAQPage",
    "@id": `${canonicalUrl}#faq`,
    mainEntity: sorted.map((faq) => ({
      "@type": "Question",
      name: sanitizeSeoText(faq.question),
      acceptedAnswer: {
        "@type": "Answer",
        text: sanitizeSeoText(faq.answer)
      }
    }))
  };
}

function buildProductNode(product, category, canonicalUrl, siteBaseUrl, defaults) {
  const rawImages = [
    product.imageUrl,
    ...(Array.isArray(product.galleryImages) ? product.galleryImages : []),
    ...(Array.isArray(product.colors) ? product.colors.map((c) => c?.imageUrl) : [])
  ].filter(Boolean);

  const uniqueImages = Array.from(
    new Set(rawImages.map((img) => toAbsoluteAssetUrl(siteBaseUrl, img)).filter(Boolean))
  );

  const priceNum = Number(product.startingPriceLkr);
  const offer = {
    "@type": "Offer",
    url: canonicalUrl,
    priceCurrency: "LKR",
    price: Number.isFinite(priceNum) && priceNum > 0 ? String(priceNum) : "0",
    availability:
      product.inStock === false
        ? "https://schema.org/OutOfStock"
        : "https://schema.org/InStock",
    itemCondition: "https://schema.org/NewCondition",
    seller: { "@id": `${siteBaseUrl}/#organization` }
  };

  if (Number.isFinite(Number(product.moq)) && Number(product.moq) > 0) {
    offer.eligibleQuantity = {
      "@type": "QuantitativeValue",
      minValue: Number(product.moq),
      unitCode: "C62"
    };
  }

  return {
    "@type": "Product",
    "@id": `${canonicalUrl}#product`,
    name: sanitizeSeoText(product.title),
    description: sanitizeSeoText(product.description || product.shortDescription || defaults.defaultDescription),
    sku: sanitizeSeoText(product.id || product.slug),
    url: canonicalUrl,
    image: uniqueImages.length ? uniqueImages : [defaults.defaultOgImage],
    brand: {
      "@type": "Brand",
      name: defaults.brandName
    },
    ...(category ? { category: sanitizeSeoText(category.name) } : {}),
    ...(product.fabric ? { material: sanitizeSeoText(product.fabric) } : {}),
    offers: offer
  };
}

/**
 * Computes normalized metadata and JSON-LD @graph for the current route and CMS data.
 */
export function buildSeoPayload({ cms = {}, activePage, seoContext = {} } = {}) {
  const page = detectActivePage(activePage);
  const siteBaseUrl = getSiteBaseUrl();
  const s = cms.siteSettings || {};

  const defaults = {
    brandName: sanitizeSeoText(s.brandName || DEFAULT_BRAND_NAME),
    authorName: sanitizeSeoText(s.seoDefaults?.authorName || DEFAULT_AUTHOR_NAME),
    authorUrl: sanitizeSeoText(s.seoDefaults?.authorUrl || DEFAULT_AUTHOR_URL),
    defaultTitle: sanitizeSeoText(
      s.seoDefaults?.title ||
        `${DEFAULT_BRAND_NAME} | Custom T-Shirt Printing & Apparel Manufacturer in Homagama`
    ),
    defaultDescription: sanitizeSeoText(
      s.seoDefaults?.description ||
        s.tagline ||
        "Custom T-shirts, polo shirts, hoodies, caps, corporate uniforms, and screen printing or embroidery from Galwila Road, Homagama, Sri Lanka."
    ),
    defaultOgImage:
      toAbsoluteAssetUrl(siteBaseUrl, s.seoDefaults?.ogImageUrl || DEFAULT_OG_IMAGE_PATH) ||
      `${siteBaseUrl}/assets/images/brand/og-thread-and-stitch.jpg`
  };

  const noIndex = NOINDEX_PAGES.has(page);
  let title = defaults.defaultTitle;
  let description = defaults.defaultDescription;
  let canonicalUrl = `${siteBaseUrl}/`;
  let ogImage = defaults.defaultOgImage;
  let ogType = "website";

  const extraNodes = [];

  if (page === "home") {
    title = formatPageTitle(defaults.defaultTitle, defaults.brandName);
    description = defaults.defaultDescription;
    canonicalUrl = `${siteBaseUrl}/`;
    ogImage = defaults.defaultOgImage;
  } else if (page === "shop") {
    const categories = (cms.categories || []).filter((c) => c && c.isVisible !== false);
    const liveCategory = getQueryParam("category");
    const categorySlug =
      liveCategory !== null ? liveCategory : seoContext?.categorySlug || "";
    const COLLECTION_SEO_MAP = {
      "sublimation-t-shirts": {
        name: "Sublimation T-Shirts & Team Sportswear",
        seoTitle: "Sublimation T-Shirts & Custom Team Jerseys | Thread & Stitch",
        seoDescription:
          "Full-color sublimation T-shirts, breathable micromesh jerseys, and wetlook sportswear manufactured in Homagama, Sri Lanka."
      },
      "corporate-t-shirts": {
        name: "Corporate T-Shirts & Polo Uniforms",
        seoTitle: "Corporate T-Shirts & Embroidered Polo Uniforms | Thread & Stitch",
        seoDescription:
          "19-color 220 GSM pique polo shirts, combed cotton crew necks, baby pique tees, and tailored staff uniforms from Homagama."
      },
      "caps-gifts": {
        name: "Caps & Corporate Gift Items",
        seoTitle: "Custom Embroidered Caps & Corporate Gifts | Thread & Stitch",
        seoDescription:
          "Branded 6-panel cotton twill caps, canvas tote bags, flasks, and promotional gift kits delivered islandwide in Sri Lanka."
      }
    };

    const activeCat = categories.find((c) => c.slug === categorySlug) || null;
    const virtualGroup = !activeCat && categorySlug ? COLLECTION_SEO_MAP[categorySlug] || null : null;

    if (activeCat) {
      title = formatPageTitle(activeCat.seoTitle || activeCat.name, defaults.brandName);
      description = sanitizeSeoText(
        activeCat.seoDescription || activeCat.description || defaults.defaultDescription
      );
      canonicalUrl = `${siteBaseUrl}/shop.html?category=${encodeURIComponent(activeCat.slug)}`;
      ogImage = toAbsoluteAssetUrl(siteBaseUrl, activeCat.imageUrl) || defaults.defaultOgImage;

      extraNodes.push(
        buildBreadcrumbNode([
          { name: "Home", url: `${siteBaseUrl}/` },
          { name: "Shop", url: `${siteBaseUrl}/shop.html` },
          { name: activeCat.name, url: canonicalUrl }
        ])
      );
    } else if (virtualGroup) {
      title = formatPageTitle(virtualGroup.seoTitle || virtualGroup.name, defaults.brandName);
      description = sanitizeSeoText(virtualGroup.seoDescription || defaults.defaultDescription);
      canonicalUrl = `${siteBaseUrl}/shop.html?category=${encodeURIComponent(categorySlug)}`;
      ogImage = defaults.defaultOgImage;

      extraNodes.push(
        buildBreadcrumbNode([
          { name: "Home", url: `${siteBaseUrl}/` },
          { name: "Shop", url: `${siteBaseUrl}/shop.html` },
          { name: virtualGroup.name, url: canonicalUrl }
        ])
      );
    } else {
      const heading = cms.homeSections?.categoriesHeading?.heading || "Shop Apparel Catalog";
      const subtitle = cms.homeSections?.categoriesHeading?.subtitle || defaults.defaultDescription;
      title = formatPageTitle(heading, defaults.brandName);
      description = sanitizeSeoText(subtitle);
      canonicalUrl = `${siteBaseUrl}/shop.html`;
      ogImage =
        toAbsoluteAssetUrl(siteBaseUrl, cms.homeSections?.midPageCtaBanner?.backgroundImageUrl) ||
        defaults.defaultOgImage;

      extraNodes.push(
        buildBreadcrumbNode([
          { name: "Home", url: `${siteBaseUrl}/` },
          { name: "Shop", url: canonicalUrl }
        ])
      );
    }
  } else if (page === "product") {
    const products = (cms.products || []).filter((p) => p && p.isVisible !== false);
    const categories = (cms.categories || []).filter((c) => c && c.isVisible !== false);
    const liveSlug = getQueryParam("slug");
    const slug = liveSlug !== null ? liveSlug : seoContext?.productSlug || "";
    const product = products.find((p) => p.slug === slug) || products[0] || null;

    if (product) {
      const category = categories.find((c) => c.slug === product.categorySlug) || null;
      title = formatPageTitle(product.seoTitle || product.title, defaults.brandName);
      description = sanitizeSeoText(
        product.seoDescription ||
          product.shortDescription ||
          product.description ||
          defaults.defaultDescription
      );
      canonicalUrl = `${siteBaseUrl}/product.html?slug=${encodeURIComponent(product.slug)}`;
      ogImage = toAbsoluteAssetUrl(siteBaseUrl, product.imageUrl) || defaults.defaultOgImage;
      ogType = "product";

      const crumbs = [
        { name: "Home", url: `${siteBaseUrl}/` },
        { name: "Shop", url: `${siteBaseUrl}/shop.html` }
      ];
      if (category) {
        crumbs.push({
          name: category.name,
          url: `${siteBaseUrl}/shop.html?category=${encodeURIComponent(category.slug)}`
        });
      }
      crumbs.push({ name: product.title, url: canonicalUrl });

      extraNodes.push(buildBreadcrumbNode(crumbs));
      extraNodes.push(buildProductNode(product, category, canonicalUrl, siteBaseUrl, defaults));
    } else {
      title = formatPageTitle("Product Details", defaults.brandName);
      description = defaults.defaultDescription;
      canonicalUrl = `${siteBaseUrl}/product.html`;
    }
  } else if (page === "custom-orders") {
    const p = cms.pages?.customOrders || {};
    title = formatPageTitle(p.heading || "Custom Orders & Bulk Printing", defaults.brandName);
    description = sanitizeSeoText(p.subtitle || p.introCopy || defaults.defaultDescription);
    canonicalUrl = `${siteBaseUrl}/custom-orders.html`;
    ogImage = toAbsoluteAssetUrl(siteBaseUrl, p.bannerImageUrl) || defaults.defaultOgImage;
  } else if (page === "get-a-quote") {
    const p = cms.pages?.getAQuote || {};
    title = formatPageTitle(p.heading || "Get a Free Quote", defaults.brandName);
    description = sanitizeSeoText(p.subtitle || defaults.defaultDescription);
    canonicalUrl = `${siteBaseUrl}/get-a-quote.html`;
    ogImage = toAbsoluteAssetUrl(siteBaseUrl, p.bannerImageUrl) || defaults.defaultOgImage;
  } else if (page === "about") {
    const p = cms.pages?.about || {};
    title = formatPageTitle(p.heading || "About Us", defaults.brandName);
    description = sanitizeSeoText(p.subtitle || defaults.defaultDescription);
    canonicalUrl = `${siteBaseUrl}/about.html`;
    ogImage = toAbsoluteAssetUrl(siteBaseUrl, p.bannerImageUrl) || defaults.defaultOgImage;
  } else if (page === "contact") {
    const p = cms.pages?.contact || {};
    title = formatPageTitle(p.heading || "Contact Us", defaults.brandName);
    description = sanitizeSeoText(p.subtitle || defaults.defaultDescription);
    canonicalUrl = `${siteBaseUrl}/contact.html`;
    ogImage = toAbsoluteAssetUrl(siteBaseUrl, p.bannerImageUrl) || defaults.defaultOgImage;

    const faqNode = buildFaqNode(cms.faqs, canonicalUrl);
    if (faqNode) extraNodes.push(faqNode);
  } else if (page === "faq") {
    const p = cms.pages?.faq || {};
    title = formatPageTitle(p.heading || "Frequently Asked Questions", defaults.brandName);
    description = sanitizeSeoText(p.subtitle || defaults.defaultDescription);
    canonicalUrl = `${siteBaseUrl}/faq.html`;
    ogImage = toAbsoluteAssetUrl(siteBaseUrl, p.bannerImageUrl) || defaults.defaultOgImage;

    const faqNode = buildFaqNode(cms.faqs, canonicalUrl);
    if (faqNode) extraNodes.push(faqNode);
  } else if (page === "gallery") {
    const p = cms.pages?.gallery || {};
    title = formatPageTitle(p.heading || "Portfolio Gallery", defaults.brandName);
    description = sanitizeSeoText(p.subtitle || defaults.defaultDescription);
    canonicalUrl = `${siteBaseUrl}/gallery.html`;
    ogImage = toAbsoluteAssetUrl(siteBaseUrl, p.bannerImageUrl) || defaults.defaultOgImage;
  } else if (page === "size-guide") {
    const p = cms.pages?.sizeGuide || {};
    title = formatPageTitle(p.heading || "Size Guide", defaults.brandName);
    description = sanitizeSeoText(p.subtitle || defaults.defaultDescription);
    canonicalUrl = `${siteBaseUrl}/size-guide.html`;
    ogImage = defaults.defaultOgImage;
  } else if (page === "cart") {
    title = formatPageTitle("Shopping Bag", defaults.brandName);
    description = sanitizeSeoText(
      `Review your selected apparel items, quantities, and delivery threshold before checkout at ${defaults.brandName}.`
    );
    canonicalUrl = `${siteBaseUrl}/cart.html`;
  } else if (page === "checkout") {
    title = formatPageTitle("Checkout", defaults.brandName);
    description = sanitizeSeoText(
      `Complete your ${defaults.brandName} order with Cash on Delivery, Bank Transfer, or Homagama Workshop Pickup.`
    );
    canonicalUrl = `${siteBaseUrl}/checkout.html`;
  } else {
    title = formatPageTitle(defaults.defaultTitle, defaults.brandName);
    canonicalUrl = `${siteBaseUrl}/${page}.html`;
  }

  const graph = noIndex
    ? []
    : [...buildOrganizationAndWebsiteNodes(cms, siteBaseUrl, defaults), ...extraNodes];

  return {
    page,
    noIndex,
    brandName: defaults.brandName,
    authorName: defaults.authorName,
    authorUrl: defaults.authorUrl,
    title,
    description,
    canonicalUrl,
    ogType,
    ogImage,
    graph
  };
}

function upsertMetaTag(attrName, attrValue, content) {
  if (typeof document === "undefined" || !document.head) return;
  const selector = `meta[${attrName}="${attrValue}"]`;
  let el = document.head.querySelector(selector);
  if (!content) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertLinkTag(rel, href) {
  if (typeof document === "undefined" || !document.head) return;
  const selector = `link[rel="${rel}"]`;
  let el = document.head.querySelector(selector);
  if (!href) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

function upsertJsonLd(graph) {
  if (typeof document === "undefined" || !document.head) return;
  let scriptEl = document.getElementById(JSON_LD_ELEMENT_ID);

  if (!Array.isArray(graph) || graph.length === 0) {
    if (scriptEl) scriptEl.remove();
    return;
  }

  if (!scriptEl) {
    scriptEl = document.createElement("script");
    scriptEl.id = JSON_LD_ELEMENT_ID;
    scriptEl.type = "application/ld+json";
    document.head.appendChild(scriptEl);
  }

  scriptEl.textContent = JSON.stringify(
    {
      "@context": "https://schema.org",
      "@graph": graph
    },
    null,
    2
  );
}

/**
 * Applies SEO tags and JSON-LD structured data into document.head.
 */
export function applySeo({ cms, activePage, seoContext } = {}) {
  if (typeof document === "undefined" || !document.head) return null;

  const resolvedCms = cms || (typeof window !== "undefined" ? window.__TS_CMS__ : null);
  if (!resolvedCms) return null;

  const payload = buildSeoPayload({
    cms: resolvedCms,
    activePage,
    seoContext
  });

  const signature = `${payload.page}|${payload.canonicalUrl}|${payload.title}|${payload.description}|${payload.ogImage}|${payload.graph.length}`;
  if (signature === lastAppliedSignature && document.getElementById(JSON_LD_ELEMENT_ID)) {
    return payload;
  }
  lastAppliedSignature = signature;

  document.title = payload.title;

  // Baseline tags
  upsertMetaTag("name", "description", payload.description);
  upsertMetaTag("name", "author", payload.authorName);
  upsertMetaTag("name", "theme-color", "#06142B");
  upsertLinkTag("author", payload.authorUrl);
  upsertLinkTag("canonical", payload.canonicalUrl);

  // Robots directive
  if (payload.noIndex) {
    upsertMetaTag("name", "robots", "noindex, nofollow");
  } else {
    upsertMetaTag("name", "robots", "index, follow");
  }

  // OpenGraph tags
  upsertMetaTag("property", "og:type", payload.ogType);
  upsertMetaTag("property", "og:locale", "en_LK");
  upsertMetaTag("property", "og:site_name", payload.brandName);
  upsertMetaTag("property", "og:title", payload.title);
  upsertMetaTag("property", "og:description", payload.description);
  upsertMetaTag("property", "og:url", payload.canonicalUrl);
  upsertMetaTag("property", "og:image", payload.ogImage);

  // Twitter Card tags
  upsertMetaTag("name", "twitter:card", "summary_large_image");
  upsertMetaTag("name", "twitter:title", payload.title);
  upsertMetaTag("name", "twitter:description", payload.description);
  upsertMetaTag("name", "twitter:image", payload.ogImage);

  // Schema.org JSON-LD @graph
  upsertJsonLd(payload.graph);

  return payload;
}

function wireBrowserHooks() {
  if (typeof window === "undefined") return;

  window.__TS_SEO_APPLY__ = applySeo;

  window.addEventListener("ts:cms-ready", (event) => {
    const detail = event?.detail || {};
    applySeo({
      cms: detail.cms || window.__TS_CMS__,
      activePage: detail.activePage,
      seoContext: detail.seoContext
    });
  });

  // Re-apply metadata when catalog/product URL query changes via History API or Back/Forward
  const refreshFromCurrentUrl = () => {
    if (window.__TS_CMS__) {
      lastAppliedSignature = "";
      applySeo({ cms: window.__TS_CMS__ });
    }
  };

  window.addEventListener("popstate", refreshFromCurrentUrl);

  if (typeof window.history?.replaceState === "function" && !window.__TS_SEO_HISTORY_PATCHED__) {
    window.__TS_SEO_HISTORY_PATCHED__ = true;
    const origReplaceState = window.history.replaceState.bind(window.history);
    const origPushState = window.history.pushState.bind(window.history);

    window.history.replaceState = function (...args) {
      const result = origReplaceState(...args);
      queueMicrotask(refreshFromCurrentUrl);
      return result;
    };

    window.history.pushState = function (...args) {
      const result = origPushState(...args);
      queueMicrotask(refreshFromCurrentUrl);
      return result;
    };
  }

  // If shell.js already finished loading CMS before seo.js executed, apply immediately
  if (window.__TS_CMS__) {
    applySeo({ cms: window.__TS_CMS__ });
  }
}

wireBrowserHooks();
