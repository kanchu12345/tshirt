/**
 * Thread & Stitch — Shared Storefront Shell (100% CMS-Driven)
 *
 * Renders Top Utility Bar, Sticky 2-Tier Header + Category Mega Menu,
 * Mobile Nav Drawer, 4-Column Dark Footer with Infinite Web Design Credit,
 * Floating WhatsApp FAB + Admin Studio Shortcut, Cart Drawer, Quick View & Size Guide Modals.
 */

import { getCmsSnapshot } from "./cms-client.js";
import { buildWhatsAppUrl, formatLkr } from "./format.js";
import { resolveAssetUrl, resolveRouteHref } from "./path-utils.js";
import {
  closeAllModals,
  escapeHtml,
  getCartItems,
  getCartTotals,
  openCartDrawer,
  removeCartItem,
  renderCartDrawerContent,
  subscribeCart,
  updateCartItemQty
} from "./store.js";

const LIGHT_LOGO_PATH = "/images/brand/thread-and-stitch-logo.png";
const DARK_LOGO_PATH = "/images/brand/thread-and-stitch-logo-light.png";

function renderBrandLogo(siteSettings, surface = "light", className = "ts-brand-logo") {
  const raw = String(siteSettings?.logoImageUrl || "").trim();
  const effectiveRaw = surface === "dark" && raw === LIGHT_LOGO_PATH ? DARK_LOGO_PATH : raw;
  const resolved = resolveAssetUrl(effectiveRaw);
  const brandName = siteSettings?.brandName || "Thread & Stitch";

  if (!resolved) {
    return `<span style="font-weight:800;" data-cms-path="siteSettings.brandName" data-cms-label="Store Brand Name (Updates All Pages)">${escapeHtml(brandName)}</span>`;
  }
  return `
    <img src="${escapeHtml(resolved)}" alt="${escapeHtml(siteSettings?.logoAlt || brandName)}" class="${escapeHtml(className)}" data-cms-path="siteSettings.logoImageUrl" data-cms-type="image" data-cms-label="Store Logo (Updates Header & Footer)" />
    <span class="sr-only">${escapeHtml(brandName)}</span>
  `;
}

function renderAnnouncementBar(cms) {
  const host = document.getElementById("ts-announcement");
  if (!host) return;
  const s = cms.siteSettings || {};
  const nav = cms.navigation || {};
  const utilityLinks = Array.isArray(nav.utilityLinks) ? nav.utilityLinks : [];
  const telHref = `tel:${String(s.phone || "").replace(/[^\d+]/g, "")}`;
  const waHref =
    s.whatsappUrl ||
    buildWhatsAppUrl(`Hi ${s.brandName || "Thread & Stitch"}, I would like a quote.`, s.whatsappInternational);

  host.innerHTML = `
    <div class="ts-utility-bar dark-surface">
      <div class="container-page">
        <!-- Mobile Compact Bar -->
        <div class="ts-utility-bar__mobile">
          <span class="ts-utility-bar__mobile-text">${escapeHtml(s.announcementBar?.mobileCompact || s.announcementBar?.primary || s.address || "")}</span>
          <a href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" class="ts-utility-bar__mobile-link">
            <span>${escapeHtml(s.whatsapp || s.phone || "")}</span>
          </a>
        </div>

        <!-- Desktop Utility Bar -->
        <div class="ts-utility-bar__desktop">
          <div class="ts-utility-group">
            ${
              s.phone
                ? `<a href="${escapeHtml(telHref)}" class="ts-utility-link">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                    <span class="font-mono">${escapeHtml(s.phone)}</span>
                  </a>`
                : ""
            }
            ${
              s.email
                ? `<a href="mailto:${escapeHtml(s.email)}" class="ts-utility-link">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                    <span>${escapeHtml(s.email)}</span>
                  </a>`
                : ""
            }
          </div>

          <div class="ts-utility-center" data-cms-path="siteSettings.announcementBar.primary" data-cms-label="Top Announcement Bar Text">
            ${escapeHtml(s.announcementBar?.primary || s.address || "")}
          </div>

        </div>
      </div>
    </div>
  `;
}

/**
 * Builds the Single-Row Top Navigation Tabs matching kanduratatshirts.lk
 * (Home, Sublimation T-Shirts, Corporate T-Shirts + About Us, Contact Us)
 * with direct page links (no dropdown menus) and auto-sync for any new Admin custom categories.
 */
function buildTopNavTabs(cms) {
  const activeCats = [...(cms.categories || [])]
    .filter((c) => c && c.slug && c.isVisible !== false)
    .sort((a, b) => (Number(a.displayOrder) || 99) - (Number(b.displayOrder) || 99));

  const groupedSlugs = new Set([
    "home",
    "sublimation-t-shirts",
    "corporate-t-shirts",
    "t-shirts",
    "polo-shirts",
    "hoodies-sweatshirts",
    "corporate-uniforms",
    "sportswear",
    "caps",
    "gift-items",
    "caps-gifts",
    "men",
    "women",
    "about",
    "contact"
  ]);

  const tabs = [
    {
      id: "tab-home",
      label: "HOME",
      slug: "home",
      href: "/"
    },
    {
      id: "tab-sublimation",
      label: "SUBLIMATION T-SHIRTS",
      slug: "sublimation-t-shirts",
      href: "/shop/sublimation-t-shirts"
    },
    {
      id: "tab-corporate",
      label: "CORPORATE T-SHIRTS",
      slug: "corporate-t-shirts",
      href: "/shop/corporate-t-shirts"
    }
  ];

  // Append any extra custom top-level categories added in Admin Studio as clean direct tabs
  activeCats
    .filter((c) => !groupedSlugs.has(c.slug))
    .forEach((customCat) => {
      tabs.push({
        id: customCat.id || `tab-${customCat.slug}`,
        label: String(customCat.name || customCat.slug).toUpperCase(),
        slug: customCat.slug,
        href: `/shop/${customCat.slug}`
      });
    });

  // Add About Us & Contact Us at the end of the top navigation bar
  const utilityLinks = Array.isArray(cms.navigation?.utilityLinks) ? cms.navigation.utilityLinks : [];
  const aboutLink = utilityLinks.find((l) => /\/about(?:\/|$)/i.test(String(l?.href || "")));
  const contactLink = utilityLinks.find((l) => /\/contact(?:\/|$)/i.test(String(l?.href || "")));

  tabs.push(
    {
      id: "tab-about",
      label: String(aboutLink?.label || "About Us").toUpperCase(),
      slug: "about",
      href: aboutLink?.href || "/about"
    },
    {
      id: "tab-contact",
      label: String(contactLink?.label || "Contact Us").toUpperCase(),
      slug: "contact",
      href: contactLink?.href || "/contact"
    }
  );

  return tabs;
}

function isCarnageTabActive(tab) {
  try {
    const path = (window.location.pathname || "").toLowerCase();
    const search = (window.location.search || "").toLowerCase();
    if (tab.slug === "home") {
      return path === "/" || path.endsWith("/index.html") || path.endsWith("/tshirt") || path.endsWith("/tshirt/");
    }
    if (tab.slug === "about") {
      return path.endsWith("/about.html") || path.endsWith("/about");
    }
    if (tab.slug === "contact") {
      return path.endsWith("/contact.html") || path.endsWith("/contact");
    }
    if (path.endsWith("/shop.html") || path.endsWith("/shop")) {
      const catParam = new URLSearchParams(search).get("category") || "";
      if (catParam === tab.slug) return true;
      if (tab.slug === "sublimation-t-shirts" && catParam === "sportswear") return true;
      if (
        tab.slug === "corporate-t-shirts" &&
        ["t-shirts", "polo-shirts", "corporate-uniforms", "hoodies-sweatshirts"].includes(catParam)
      ) {
        return true;
      }
    }
  } catch {
    return false;
  }
  return false;
}

function renderHeader(cms) {
  const host = document.getElementById("ts-header");
  if (!host) return;
  const s = cms.siteSettings || {};
  const nav = cms.navigation || {};
  const navTabs = buildTopNavTabs(cms);
  const ctaLabel = nav.ctaButton?.label || s.headerCtaText || "";
  const ctaHref = resolveRouteHref(nav.ctaButton?.href || s.headerCtaHref || "/custom-orders");
  const { count, subtotalLkr } = getCartTotals();
  const symbol = s.currencySymbol || "Rs.";

  host.innerHTML = `
    <header class="ts-header" id="ts-site-header">
      <div class="container-page ts-header__inner">
        <div class="ts-header__left">
          <button type="button" class="btn-icon ts-menu-toggle" id="ts-open-mobile-nav" aria-label="Open navigation menu">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>

          <a href="${escapeHtml(resolveRouteHref("/"))}" class="ts-brand-link">
            ${renderBrandLogo(s, "light", "ts-brand-logo")}
          </a>
        </div>

        <!-- Clean Single-Row Direct Desktop Navigation -->
        <nav class="ts-carnage-nav" aria-label="Primary Navigation">
          <ul class="ts-carnage-menu">
            ${navTabs
              .map((tab) => {
                const tabHref = resolveRouteHref(tab.href);
                const isActive = isCarnageTabActive(tab);
                return `
                  <li class="ts-carnage-item ${isActive ? "is-active" : ""}" data-nav-cat="${escapeHtml(tab.slug)}">
                    <a href="${escapeHtml(tabHref)}" class="ts-carnage-trigger"${isActive ? ' aria-current="page"' : ""}>
                      <span>${escapeHtml(tab.label)}</span>
                    </a>
                  </li>
                `;
              })
              .join("")}
          </ul>
        </nav>

        <div class="ts-header__actions">
          <button type="button" class="btn-icon" id="ts-search-toggle" aria-label="Search products" aria-expanded="false">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </button>

          ${
            ctaLabel
              ? `<a href="${escapeHtml(ctaHref)}" class="btn btn-primary ts-header-cta" data-cms-path="siteSettings.headerCtaText" data-cms-label="Top Right Header Button Text">${escapeHtml(ctaLabel)}</a>`
              : ""
          }
        </div>
      </div>

      <div class="ts-search-panel" id="ts-search-panel">
        <div class="container-page">
          <form class="ts-search-form" id="ts-header-search-form">
            <label for="ts-header-search-input" class="sr-only">Search catalog</label>
            <input type="search" id="ts-header-search-input" class="ts-search-input" placeholder="Search T-shirts, polo shirts, hoodies, caps, uniforms..." />
            <button type="submit" class="btn btn-primary">Search</button>
          </form>
        </div>
      </div>
    </header>
  `;

  // Sticky scroll shadow
  const headerEl = document.getElementById("ts-site-header");
  const onScroll = () => {
    headerEl?.classList.toggle("is-scrolled", window.scrollY > 24);
    document.getElementById("ts-fab-top")?.classList.toggle("is-visible", window.scrollY > 300);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Search toggle
  const searchToggle = document.getElementById("ts-search-toggle");
  const searchPanel = document.getElementById("ts-search-panel");
  const searchInput = document.getElementById("ts-header-search-input");
  searchToggle?.addEventListener("click", () => {
    const isOpen = searchPanel?.classList.toggle("is-open");
    searchToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    if (isOpen) searchInput?.focus();
  });

  document.getElementById("ts-header-search-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = String(searchInput?.value || "").trim();
    const target = q ? `/shop?q=${encodeURIComponent(q)}` : "/shop";
    window.location.href = resolveRouteHref(target);
  });

  document.getElementById("ts-open-cart")?.addEventListener("click", () => openCartDrawer(cms));
  document.getElementById("ts-open-mobile-nav")?.addEventListener("click", () => {
    closeAllModals();
    document.getElementById("ts-mobile-nav-backdrop")?.classList.add("is-open");
    document.body.style.overflow = "hidden";
  });
}

function renderFooter(cms) {
  const host = document.getElementById("ts-footer");
  if (!host) return;
  const s = cms.siteSettings || {};
  const nav = cms.navigation || {};
  const columns = Array.isArray(nav.footerColumns) ? nav.footerColumns : [];
  const telHref = `tel:${String(s.phone || "").replace(/[^\d+]/g, "")}`;
  const waHref =
    s.whatsappUrl ||
    buildWhatsAppUrl(`Hi ${s.brandName || "Thread & Stitch"}! I would like to inquire about custom apparel or bulk orders.`, s.whatsappInternational);

  host.innerHTML = `
    <footer class="ts-footer dark-surface">
      <div class="container-page">
        <div class="ts-footer-grid">
          <div>
            <a href="${escapeHtml(resolveRouteHref("/"))}" style="display:inline-flex;align-items:center;gap:10px;">
              ${renderBrandLogo(s, "dark", "ts-footer__logo")}
            </a>
            <p class="ts-footer__desc" data-cms-path="siteSettings.footerDescription" data-cms-label="Footer About Text">${escapeHtml(s.footerDescription || "")}</p>
            <div class="ts-footer__actions">
              <a href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">
                <span>WhatsApp ${escapeHtml(s.whatsapp || "")}</span>
              </a>
              <a href="${escapeHtml(telHref)}" class="btn btn-ghost-light btn-sm">
                <span>Call Workshop</span>
              </a>
            </div>
          </div>

          ${columns
            .map(
              (col) => `
              <div>
                <h2>${escapeHtml(col.title)}</h2>
                <ul class="ts-footer-list">
                  ${(col.links || [])
                    .map(
                      (link) => `
                      <li>
                        <a href="${escapeHtml(resolveRouteHref(link.href))}" class="ts-footer-link">
                          <span class="ts-footer-bullet" aria-hidden="true"></span>
                          <span>${escapeHtml(link.label)}</span>
                        </a>
                      </li>`
                    )
                    .join("")}
                </ul>
              </div>`
            )
            .join("")}

          <div>
            <h2>Get In Touch</h2>
            ${
              s.address
                ? `<div class="ts-footer-contact-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                    <span data-cms-path="siteSettings.address" data-cms-label="Workshop Address (Auto-updates All Pages)">${escapeHtml(s.address)}</span>
                  </div>`
                : ""
            }
            ${
              s.phone
                ? `<div class="ts-footer-contact-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                    <a href="${escapeHtml(telHref)}" class="font-mono" style="color:inherit;" data-cms-path="siteSettings.phone" data-cms-label="Phone Number (Auto-updates All Pages)">${escapeHtml(s.phone)}</a>
                  </div>`
                : ""
            }
            ${
              s.email
                ? `<div class="ts-footer-contact-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                    <a href="mailto:${escapeHtml(s.email)}" class="wrap-anywhere" style="color:inherit;" data-cms-path="siteSettings.email" data-cms-label="Contact Email (Auto-updates All Pages)">${escapeHtml(s.email)}</a>
                  </div>`
                : ""
            }
            ${
              s.openingHours
                ? `<div class="ts-footer-contact-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    <span data-cms-path="siteSettings.openingHours" data-cms-label="Opening Hours (Auto-updates All Pages)">${escapeHtml(s.openingHours)}</span>
                  </div>`
                : ""
            }
          </div>
        </div>

        <div class="ts-footer-bottom">
          <p style="margin:0;">${escapeHtml(s.copyrightText || "")}</p>
          <div class="ts-footer-craft-anim" aria-hidden="true" title="Cut, Stitch & Print">
            <svg viewBox="0 0 220 38" width="220" height="38" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Animated dashed stitch track -->
              <line x1="50" y1="28" x2="174" y2="28" stroke="#06142B" stroke-width="2" stroke-dasharray="5 5" class="ts-stitch-line" />

              <!-- Cute Mini Sewing Machine (left) -->
              <g class="ts-sew-machine">
                <rect x="8" y="27" width="38" height="6" rx="3" fill="#06142B" />
                <path d="M36 27V11C36 8.8 34.2 7 32 7H19C15.5 7 13 9.5 13 13V18H21V13.5H29V27H36Z" fill="#06142B" />
                <circle cx="38" cy="14" r="3.5" fill="#FFFFFF" stroke="#06142B" stroke-width="1.8" class="ts-sew-wheel" />
                <rect x="23" y="3" width="5" height="4" rx="1" fill="#06142B" />
                <!-- Moving Needle -->
                <line x1="17" y1="18" x2="17" y2="26" stroke="#06142B" stroke-width="1.8" stroke-linecap="round" class="ts-sew-needle" />
              </g>

              <!-- Cute Snipping Scissors (middle) -->
              <g class="ts-scissors">
                <g class="ts-scissor-blade-top">
                  <line x1="104" y1="18" x2="120" y2="11" stroke="#06142B" stroke-width="2.2" stroke-linecap="round" />
                  <circle cx="100" cy="20" r="3.2" stroke="#06142B" stroke-width="1.8" fill="#B3D236" />
                </g>
                <g class="ts-scissor-blade-bot">
                  <line x1="104" y1="18" x2="120" y2="25" stroke="#06142B" stroke-width="2.2" stroke-linecap="round" />
                  <circle cx="100" cy="14" r="3.2" stroke="#06142B" stroke-width="1.8" fill="#B3D236" />
                </g>
                <circle cx="108" cy="18" r="1.4" fill="#FFFFFF" />
              </g>

              <!-- Cute Finished T-Shirt (right) -->
              <g class="ts-mini-tshirt">
                <path d="M186 9L178 14L182 20L186 18V31H204V18L208 20L212 14L204 9L199 12.5H191L186 9Z" fill="#06142B" />
                <path d="M192 10.5C193.5 13 196.5 13 198 10.5" stroke="#B3D236" stroke-width="1.6" stroke-linecap="round" />
                <circle cx="198.5" cy="18" r="1.8" fill="#B3D236" />
              </g>
            </svg>
          </div>
          <div class="ts-footer-bottom__right">
            <a href="${escapeHtml(resolveRouteHref("/admin/login"))}" class="ts-utility-link">Admin Studio</a>
            ${
              s.footerCreditText
                ? `<a href="${escapeHtml(s.footerCreditUrl || "https://infiniteweb.dev/")}" target="_blank" rel="noopener noreferrer" class="infinite-credit-badge">${escapeHtml(s.footerCreditText)}</a>`
                : ""
            }
          </div>
        </div>
      </div>
    </footer>
  `;
}

function renderOverlays(cms) {
  let host = document.getElementById("ts-overlays");
  if (!host) {
    host = document.createElement("div");
    host.id = "ts-overlays";
    document.body.appendChild(host);
  }
  const s = cms.siteSettings || {};
  const nav = cms.navigation || {};
  const navTabs = buildTopNavTabs(cms);
  const utilityLinks = Array.isArray(nav.utilityLinks) ? nav.utilityLinks : [];
  const waHref =
    s.whatsappUrl ||
    buildWhatsAppUrl(`Hi ${s.brandName || "Thread & Stitch"}, I would like to discuss a custom apparel order.`, s.whatsappInternational);
  const telHref = `tel:${String(s.phone || "+94741134881").replace(/[^\d+]/g, "")}`;

  host.innerHTML = `
    <!-- Floating Actions: WhatsApp Pulse + Scroll To Top -->
    <div class="ts-fab-stack">
      <a href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" class="ts-fab-wa" aria-label="Chat on WhatsApp" title="WhatsApp Quote">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.6 5.96L0 24l6.28-1.65a11.87 11.87 0 0 0 5.78 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.47-8.42ZM12.07 21.8h-.01a9.88 9.88 0 0 1-5.04-1.38l-.36-.21-3.73.98 1-3.64-.24-.37a9.87 9.87 0 0 1-1.52-5.26c0-5.46 4.44-9.9 9.91-9.9 2.65 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.88-9.91 9.88Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z"/></svg>
      </a>
      <button type="button" id="ts-fab-top" class="ts-fab-top" aria-label="Scroll back to top">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>
      </button>
    </div>

    <!-- Mobile Sticky Bottom Action Bar (Android / Mobile) -->
    <div class="ts-mobile-sticky-bar" aria-label="Quick Contact Actions">
      <a href="${escapeHtml(telHref)}" class="ts-mobile-sticky-bar__btn ts-mobile-sticky-bar__btn--call">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
        <span>Call Now</span>
      </a>
      <a href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" class="ts-mobile-sticky-bar__btn ts-mobile-sticky-bar__btn--wa">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.6 5.96L0 24l6.28-1.65a11.87 11.87 0 0 0 5.78 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.47-8.42Z"/></svg>
        <span>WhatsApp Quote</span>
      </a>
    </div>

    <!-- Mobile Navigation Drawer -->
    <div class="ts-drawer-backdrop" id="ts-mobile-nav-backdrop" data-close-backdrop>
      <aside class="ts-drawer ts-drawer--left" role="dialog" aria-modal="true" aria-label="Mobile Navigation">
        <div class="ts-drawer__header">
          <div style="display:flex;align-items:center;gap:8px;">
            ${renderBrandLogo(s, "dark", "ts-brand-logo")}
          </div>
          <button type="button" class="btn-icon" data-close-modal aria-label="Close navigation menu">✕</button>
        </div>
        <div class="ts-drawer__body">
          <div style="margin-bottom:16px;">
            <a href="${escapeHtml(resolveRouteHref(nav.ctaButton?.href || "/custom-orders"))}" class="btn btn-primary btn-block">${escapeHtml(nav.ctaButton?.label || s.headerCtaText || "Get a Quote")}</a>
          </div>
          <p style="font-size:0.75rem;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;color:var(--text-muted);margin:0 0 8px;">Navigation</p>
          <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:22px;">
            ${navTabs
              .map(
                (tab) =>
                  `<a href="${escapeHtml(resolveRouteHref(tab.href))}" class="ts-mobile-mega-acc ts-mobile-mega-acc__sum" style="text-decoration:none;"><span>${escapeHtml(tab.label)}</span></a>`
              )
              .join("")}
          </div>

          <p style="font-size:0.75rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);margin:0 0 8px;">Pages</p>
          <div style="display:flex;flex-direction:column;gap:2px;">
            ${utilityLinks
              .map(
                (l) =>
                  `<a href="${escapeHtml(resolveRouteHref(l.href))}" style="display:flex;align-items:center;min-height:40px;font-weight:600;color:var(--bb-navy-deep);border-bottom:1px solid var(--border-subtle);">${escapeHtml(l.label)}</a>`
              )
              .join("")}
            <a href="${escapeHtml(resolveRouteHref("/size-guide"))}" style="display:flex;align-items:center;min-height:40px;font-weight:600;color:var(--bb-navy-deep);border-bottom:1px solid var(--border-subtle);">Size Guide</a>
            <a href="${escapeHtml(resolveRouteHref("/admin/login"))}" style="display:flex;align-items:center;min-height:40px;font-weight:600;color:var(--bb-cobalt);">Admin CMS Studio</a>
          </div>
        </div>
        <div class="ts-drawer__footer">
          <a href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-block">${escapeHtml(nav.mobileQuickCta?.label || `WhatsApp ${s.whatsapp || ""}`)}</a>
        </div>
      </aside>
    </div>

    <!-- Shopping Bag Drawer -->
    <div class="ts-drawer-backdrop" id="ts-cart-drawer-backdrop" data-close-backdrop>
      <aside class="ts-drawer ts-drawer--right" role="dialog" aria-modal="true" aria-label="Shopping Bag">
        <div class="ts-drawer__header">
          <h2 style="margin:0;font-family:var(--font-display);font-size:1.05rem;">Your Shopping Bag</h2>
          <button type="button" class="btn-icon" data-close-modal aria-label="Close shopping bag">✕</button>
        </div>
        <div class="ts-drawer__body" id="ts-cart-drawer-body"></div>
        <div class="ts-drawer__footer" id="ts-cart-drawer-footer"></div>
      </aside>
    </div>

    <!-- Product Quick View Modal -->
    <div class="ts-backdrop" id="ts-quickview-backdrop" data-close-backdrop>
      <div class="ts-modal" role="dialog" aria-modal="true" aria-label="Product Quick View">
        <div class="ts-modal__header">
          <h2 style="margin:0;font-family:var(--font-display);font-size:1.05rem;">Quick View</h2>
          <button type="button" class="btn-icon" data-close-modal aria-label="Close quick view">✕</button>
        </div>
        <div class="ts-modal__body" id="ts-quickview-body"></div>
      </div>
    </div>

    <!-- Size Guide Modal -->
    <div class="ts-backdrop" id="ts-sizeguide-backdrop" data-close-backdrop>
      <div class="ts-modal" role="dialog" aria-modal="true" aria-label="Size Guide">
        <div class="ts-modal__header">
          <h2 style="margin:0;font-family:var(--font-display);font-size:1.05rem;">${escapeHtml(cms.pages?.sizeGuide?.heading || "Size Guide")}</h2>
          <button type="button" class="btn-icon" data-close-modal aria-label="Close size guide">✕</button>
        </div>
        <div class="ts-modal__body" id="ts-sizeguide-body"></div>
      </div>
    </div>
  `;

  // Scroll-to-top click
  document.getElementById("ts-fab-top")?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Close overlays via backdrop click, close buttons, or Escape key
  host.addEventListener("click", (e) => {
    if (e.target.hasAttribute("data-close-backdrop") || e.target.closest("[data-close-modal]")) {
      closeAllModals();
    }
    const dec = e.target.closest("[data-cart-dec]");
    if (dec) {
      const key = dec.getAttribute("data-cart-dec");
      const item = getCartItems().find((i) => i.key === key);
      if (item) updateCartItemQty(key, (item.quantity || 1) - 1);
      renderCartDrawerContent(cms);
    }
    const inc = e.target.closest("[data-cart-inc]");
    if (inc) {
      const key = inc.getAttribute("data-cart-inc");
      const item = getCartItems().find((i) => i.key === key);
      if (item) updateCartItemQty(key, (item.quantity || 1) + 1);
      renderCartDrawerContent(cms);
    }
    const rem = e.target.closest("[data-cart-remove]");
    if (rem) {
      removeCartItem(rem.getAttribute("data-cart-remove"));
      renderCartDrawerContent(cms);
    }
  });

  host.addEventListener("change", (e) => {
    const qtyInput = e.target.closest("[data-cart-qty]");
    if (qtyInput) {
      updateCartItemQty(qtyInput.getAttribute("data-cart-qty"), qtyInput.value);
      renderCartDrawerContent(cms);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllModals();
  });
}

function updateHeaderCartBadge(cms) {
  const { count, subtotalLkr } = getCartTotals();
  const countEl = document.getElementById("ts-header-cart-count");
  const subEl = document.getElementById("ts-header-cart-subtotal");
  if (countEl) countEl.textContent = String(count);
  if (subEl) {
    if (subtotalLkr > 0) {
      subEl.textContent = formatLkr(subtotalLkr, cms?.siteSettings?.currencySymbol || "Rs.");
      subEl.style.display = "";
    } else {
      subEl.style.display = "none";
    }
  }
}

/**
 * Bootstraps the shared storefront shell from CMS and notifies optional SEO hook.
 */
export async function initStorefrontShell({ activePage = "home", seoContext = {} } = {}) {
  let isVisualEdit = false;
  try {
    isVisualEdit = new URLSearchParams(window.location.search).get("edit") === "1";
  } catch {
    isVisualEdit = false;
  }
  const cms = await getCmsSnapshot({ forceRefresh: isVisualEdit });
  const s = cms.siteSettings || {};

  // Apply dynamic favicon from CMS
  if (s.faviconUrl) {
    let iconLink = document.querySelector('link[rel="icon"]');
    if (!iconLink) {
      iconLink = document.createElement("link");
      iconLink.rel = "icon";
      document.head.appendChild(iconLink);
    }
    iconLink.href = resolveAssetUrl(s.faviconUrl);
  }

  renderAnnouncementBar(cms);
  renderHeader(cms);
  renderFooter(cms);
  renderOverlays(cms);

  subscribeCart(() => {
    updateHeaderCartBadge(cms);
    renderCartDrawerContent(cms);
  });

  // Notify optional seo.js hook (to be added by SEO Specialist)
  window.__TS_CMS__ = cms;
  window.dispatchEvent(new CustomEvent("ts:cms-ready", { detail: { cms, activePage, seoContext } }));
  if (typeof window.__TS_SEO_APPLY__ === "function") {
    try {
      window.__TS_SEO_APPLY__({ cms, activePage, seoContext });
    } catch {
      // Non-fatal
    }
  }

  // Silent background refresh if live Firestore updates arrive after instant cached render
  if (!window.__TS_CMS_UPDATE_BOUND__) {
    window.__TS_CMS_UPDATE_BOUND__ = true;
    window.addEventListener("ts:cms-updated", (ev) => {
      const nextCms = ev?.detail?.cms;
      if (!nextCms) return;
      renderAnnouncementBar(nextCms);
      renderHeader(nextCms);
      renderFooter(nextCms);
      renderOverlays(nextCms);
      if (typeof window.__TS_SEO_APPLY__ === "function") {
        try {
          window.__TS_SEO_APPLY__({ cms: nextCms, activePage, seoContext });
        } catch {
          // Non-fatal
        }
      }
    });
  }

  // Lazy-load Visual Live Editor when ?edit=1 is present in URL
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("edit") === "1") {
      setTimeout(() => {
        import("./visual-editor.js?v=20261211b")
          .then((mod) => mod.initVisualEditor(cms))
          .catch((err) => console.error("[VisualEditor]", err));
      }, 150);
    }
  } catch {
    // Non-fatal
  }

  return { cms };
}

// Smooth Scroll Reveal for cards and sections
(function initGlobalScrollReveal() {
  if (typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const observeAll = () => {
    const targets = document.querySelectorAll(
      ".ts-cat-card, .ts-trust-card, .ts-testimonial-card, .ts-stat-item, .ts-welcome-center, .section-header, .ts-need-copy, .ts-quote-banner__content"
    );
    if (!targets.length || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    targets.forEach((el) => {
      if (!el.classList.contains("is-revealed")) {
        el.classList.add("ts-reveal-item");
        io.observe(el);
      }
    });
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(observeAll, 250));
  } else {
    setTimeout(observeAll, 250);
  }
})();
