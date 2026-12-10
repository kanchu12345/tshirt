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

          <div class="ts-utility-group">
            ${utilityLinks
              .map(
                (link) =>
                  `<a href="${escapeHtml(resolveRouteHref(link.href))}" class="ts-utility-link">${escapeHtml(link.label)}</a>`
              )
              .join("")}
            <span class="ts-utility-divider" aria-hidden="true"></span>
            <a href="${escapeHtml(resolveRouteHref("/admin/login"))}" class="ts-utility-link" title="Admin CMS Studio">Admin</a>
          </div>
        </div>
      </div>
    </div>
  `;
}

/**
 * Builds the Single-Row Top Menu + Carnage-Style Full-Width Visual Mega-Menu Tabs
 * matching kanduratatshirts.lk (Home, Sublimation T-shirts, Corporate T-shirts + Caps & Gifts)
 * automatically synced from live CMS categories & products!
 */
function buildCarnageMegaMenuTabs(cms) {
  const activeCats = [...(cms.categories || [])]
    .filter((c) => c && c.slug && c.isVisible !== false)
    .sort((a, b) => (Number(a.displayOrder) || 99) - (Number(b.displayOrder) || 99));

  const catMap = new Map(activeCats.map((c) => [c.slug, c]));
  const allProducts = (cms.products || []).filter((p) => p && p.isVisible !== false);

  const toSubSlug = (s) =>
    String(s || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  const findCatImg = (slug, fallback) => catMap.get(slug)?.imageUrl || fallback;
  const findProdImg = (catSlug, fallback) => {
    const p = allProducts.find((item) => item.categorySlug === catSlug && (item.colors?.[0]?.imageUrl || item.imageUrl));
    return p?.colors?.[0]?.imageUrl || p?.imageUrl || findCatImg(catSlug, fallback);
  };

  const subsFromCat = (catSlug) => {
    const cat = catMap.get(catSlug);
    if (!cat) return [];
    const subs = Array.isArray(cat.subcategories) ? cat.subcategories.filter(Boolean) : [];
    return subs.map((subLabel) => ({
      label: subLabel,
      href: `/shop/${cat.slug}?style=${toSubSlug(subLabel)}`
    }));
  };

  // Standard slugs rolled into the top-level menu pillars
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
    "women"
  ]);

  const corporateExploreLinks = [
    ...subsFromCat("t-shirts").slice(0, 3),
    ...subsFromCat("polo-shirts").slice(0, 3),
    ...subsFromCat("corporate-uniforms").slice(0, 2),
    { label: "Shop All Corporate", href: "/shop/corporate-t-shirts", isStrong: true }
  ];

  const sublimationExploreLinks = [
    ...subsFromCat("sportswear"),
    { label: "Wetlook Crew Neck Tees", href: "/shop/t-shirts?style=wetlook" },
    { label: "Shop All Sublimation", href: "/shop/sublimation-t-shirts", isStrong: true }
  ];

  const tabs = [
    {
      id: "tab-home",
      label: "HOME",
      slug: "home",
      href: "/",
      hasDropdown: false
    },
    {
      id: "tab-sublimation",
      label: "SUBLIMATION T-SHIRTS",
      slug: "sublimation-t-shirts",
      href: "/shop/sublimation-t-shirts",
      hasDropdown: true,
      columns: [
        {
          heading: "Featured",
          links: [
            { label: "All Sublimation T-Shirts", href: "/shop/sublimation-t-shirts" },
            { label: "Sublimation Team Jerseys", href: "/shop/sportswear?style=sublimation-jerseys" },
            { label: "Wetlook & Dry-Fit Tees", href: "/shop/t-shirts?style=wetlook" },
            { label: "Custom Team Kit Quote", href: "/get-a-quote" }
          ]
        },
        {
          heading: "Explore Styles",
          links: sublimationExploreLinks
        }
      ],
      cards: [
        {
          title: "Sublimation Team Jerseys",
          subtitle: "Full-Colour Breathable Micromesh",
          imageUrl: findCatImg("sportswear", "/images/tshirt-lk/cat-jersey.jpg"),
          href: "/shop/sublimation-t-shirts"
        },
        {
          title: "Wetlook & Athletic Wear",
          subtitle: "Custom Printed for Clubs & Events",
          imageUrl: findProdImg("sportswear", "/images/tshirt-lk/cat-sportswear.jpg"),
          href: "/shop/sportswear"
        }
      ]
    },
    {
      id: "tab-corporate",
      label: "CORPORATE T-SHIRTS",
      slug: "corporate-t-shirts",
      href: "/shop/corporate-t-shirts",
      hasDropdown: true,
      columns: [
        {
          heading: "Featured",
          links: [
            { label: "19-Colour Pique Polos", href: "/shop/polo-shirts" },
            { label: "Single Jersey Crew Necks", href: "/shop/t-shirts?style=single-jersey" },
            { label: "Heavyweight Oversized Tees", href: "/shop/t-shirts?style=oversized" },
            { label: "Office & Staff Uniforms", href: "/shop/corporate-uniforms" },
            { label: "Request Bulk Quote", href: "/get-a-quote" }
          ]
        },
        {
          heading: "Explore Styles",
          links: corporateExploreLinks
        }
      ],
      cards: [
        {
          title: "19-Colour Corporate Polos",
          subtitle: "220 GSM Pique · Precision Embroidery",
          imageUrl: findProdImg("polo-shirts", "/images/tshirt-lk/polo-midnight-navy.jpg"),
          href: "/shop/polo-shirts"
        },
        {
          title: "Crew Neck Tees & Uniforms",
          subtitle: "180–240 GSM Combed Cotton & Workwear",
          imageUrl: findCatImg("corporate-uniforms", "/images/tshirt-lk/cat-uniform.jpg"),
          href: "/shop/corporate-t-shirts"
        }
      ]
    },
    {
      id: "tab-caps-gifts",
      label: "CAPS & GIFTS",
      slug: "caps-gifts",
      href: "/shop/caps-gifts",
      hasDropdown: true,
      columns: [
        {
          heading: catMap.get("caps")?.name || "Headwear & Caps",
          links: [
            { label: "All Embroidered Caps", href: "/shop/caps" },
            ...subsFromCat("caps")
          ]
        },
        {
          heading: catMap.get("gift-items")?.name || "Promotional Gifts",
          links: [
            { label: "All Corporate Gift Items", href: "/shop/gift-items" },
            ...subsFromCat("gift-items"),
            { label: "Shop All Caps & Gifts", href: "/shop/caps-gifts", isStrong: true }
          ]
        }
      ],
      cards: [
        {
          title: "Embroidered Twill Caps",
          subtitle: "6-Panel, Trucker & Event Headwear",
          imageUrl: findCatImg("caps", "/images/tshirt-lk/cat-caps.jpg"),
          href: "/shop/caps"
        },
        {
          title: "Branded Corporate Gifts",
          subtitle: "Tote Bags, Flasks, Mugs & Merch",
          imageUrl: findCatImg("gift-items", "/images/categories/gift-items.jpg"),
          href: "/shop/gift-items"
        }
      ]
    }
  ];

  // Append any extra custom top-level categories the Admin adds in Admin Studio!
  activeCats
    .filter((c) => !groupedSlugs.has(c.slug))
    .forEach((customCat) => {
      const customSubs = subsFromCat(customCat.slug);
      tabs.push({
        id: customCat.id || `tab-${customCat.slug}`,
        label: String(customCat.name || customCat.slug).toUpperCase(),
        slug: customCat.slug,
        href: `/shop/${customCat.slug}`,
        hasDropdown: true,
        columns: [
          {
            heading: "Featured",
            links: [
              { label: `All ${customCat.name}`, href: `/shop/${customCat.slug}`, isStrong: true },
              { label: "Custom Bulk Quote", href: "/get-a-quote" }
            ]
          },
          ...(customSubs.length > 0
            ? [
                {
                  heading: "Explore Styles",
                  links: customSubs
                }
              ]
            : [])
        ],
        cards: [
          {
            title: customCat.name,
            subtitle: customCat.description ? String(customCat.description).slice(0, 52) : "Explore Collection",
            imageUrl: customCat.imageUrl || "/images/tshirt-lk/cat-tshirts.jpg",
            href: `/shop/${customCat.slug}`
          },
          {
            title: "Custom Branding & Bulk Orders",
            subtitle: "Screen Print, DTF & Embroidery",
            imageUrl: findProdImg(customCat.slug, customCat.imageUrl || "/images/tshirt-lk/cat-polo.jpg"),
            href: "/custom-orders"
          }
        ]
      });
    });

  return tabs;
}

function renderHeader(cms) {
  const host = document.getElementById("ts-header");
  if (!host) return;
  const s = cms.siteSettings || {};
  const nav = cms.navigation || {};
  const megaTabs = buildCarnageMegaMenuTabs(cms);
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

        <!-- Carnage-Style Single-Row Inline Desktop Navigation + Full-Width Visual Mega-Menu -->
        <nav class="ts-carnage-nav" aria-label="Primary Categories">
          <ul class="ts-carnage-menu">
            ${megaTabs
              .map((tab) => {
                const tabHref = resolveRouteHref(tab.href);
                const hasMenu = tab.hasDropdown !== false && Array.isArray(tab.columns) && tab.columns.length > 0;
                return `
                  <li class="ts-carnage-item" data-nav-cat="${escapeHtml(tab.slug)}">
                    <a href="${escapeHtml(tabHref)}" class="ts-carnage-trigger">
                      <span>${escapeHtml(tab.label)}</span>
                      ${
                        hasMenu
                          ? `<svg class="ts-carnage-chevron" viewBox="0 0 12 8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 1.75 6 6.25l4.5-4.5"/></svg>`
                          : ""
                      }
                    </a>

                    ${
                      hasMenu
                        ? `
                        <div class="ts-carnage-mega" role="region" aria-label="${escapeHtml(tab.label)} Menu">
                          <div class="container-page ts-carnage-mega__inner">
                            <div class="ts-carnage-mega__columns">
                              ${(tab.columns || [])
                                .map(
                                  (col) => `
                                  <div class="ts-carnage-mega__col">
                                    <span class="ts-carnage-mega__heading">${escapeHtml(col.heading)}</span>
                                    <ul class="ts-carnage-mega__list">
                                      ${(col.links || [])
                                        .map(
                                          (lnk) => `
                                          <li>
                                            <a href="${escapeHtml(resolveRouteHref(lnk.href))}" class="ts-carnage-mega__link ${lnk.isStrong ? "ts-carnage-mega__link--strong" : ""}">
                                              <span>${escapeHtml(lnk.label)}</span>
                                              ${lnk.isStrong ? `<span aria-hidden="true">→</span>` : ""}
                                            </a>
                                          </li>`
                                        )
                                        .join("")}
                                    </ul>
                                  </div>`
                                )
                                .join("")}
                            </div>

                            <div class="ts-carnage-mega__cards">
                              ${(tab.cards || [])
                                .slice(0, 2)
                                .map(
                                  (card) => `
                                  <a href="${escapeHtml(resolveRouteHref(card.href))}" class="ts-carnage-card">
                                    <div class="ts-carnage-card__media">
                                      <img src="${escapeHtml(resolveAssetUrl(card.imageUrl))}" alt="${escapeHtml(card.title)}" loading="lazy" />
                                      <div class="ts-carnage-card__scrim" aria-hidden="true"></div>
                                      <div class="ts-carnage-card__caption">
                                        <strong class="ts-carnage-card__title">${escapeHtml(card.title)}</strong>
                                        ${card.subtitle ? `<span class="ts-carnage-card__sub">${escapeHtml(card.subtitle)}</span>` : ""}
                                      </div>
                                    </div>
                                  </a>`
                                )
                                .join("")}
                            </div>
                          </div>
                        </div>`
                        : ""
                    }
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

          <button type="button" class="ts-cart-btn" id="ts-open-cart" aria-label="Open shopping bag">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--bb-cobalt)" stroke-width="2.2" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            <span class="ts-cart-badge tabular-nums" id="ts-header-cart-count">${count}</span>
            <span class="ts-cart-subtotal tabular-nums" id="ts-header-cart-subtotal" style="${subtotalLkr > 0 ? "" : "display:none;"}">${escapeHtml(formatLkr(subtotalLkr, symbol))}</span>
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

  // Smooth keyboard & hover mega-menu accessibility
  const navItems = host.querySelectorAll(".ts-carnage-item");
  let closeTimer = null;
  navItems.forEach((item) => {
    item.addEventListener("mouseenter", () => {
      if (closeTimer) clearTimeout(closeTimer);
      navItems.forEach((other) => {
        if (other !== item) other.classList.remove("is-open");
      });
      item.classList.add("is-open");
    });
    item.addEventListener("mouseleave", () => {
      closeTimer = setTimeout(() => {
        item.classList.remove("is-open");
      }, 110);
    });
    item.addEventListener("focusin", () => {
      navItems.forEach((other) => {
        if (other !== item) other.classList.remove("is-open");
      });
      item.classList.add("is-open");
    });
    item.addEventListener("focusout", (e) => {
      if (!item.contains(e.relatedTarget)) {
        item.classList.remove("is-open");
      }
    });
  });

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
  const megaTabs = buildCarnageMegaMenuTabs(cms);
  const utilityLinks = Array.isArray(nav.utilityLinks) ? nav.utilityLinks : [];
  const waHref =
    s.whatsappUrl ||
    buildWhatsAppUrl(`Hi ${s.brandName || "Thread & Stitch"}, I would like to discuss a custom apparel order.`, s.whatsappInternational);

  host.innerHTML = `
    <!-- Scroll To Top -->
    <div class="ts-fab-stack">
      <button type="button" id="ts-fab-top" class="ts-fab-top" aria-label="Scroll back to top">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>
      </button>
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
          <p style="font-size:0.75rem;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;color:var(--text-muted);margin:0 0 8px;">Shop Collections</p>
          <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:22px;">
            ${megaTabs
              .map((tab) => {
                const hasMenu = tab.hasDropdown !== false && Array.isArray(tab.columns) && tab.columns.length > 0;
                if (!hasMenu) {
                  return `<a href="${escapeHtml(resolveRouteHref(tab.href))}" class="ts-mobile-mega-acc ts-mobile-mega-acc__sum" style="text-decoration:none;"><span>${escapeHtml(tab.label)}</span></a>`;
                }
                return `
                <details class="ts-mobile-mega-acc">
                  <summary class="ts-mobile-mega-acc__sum">
                    <span>${escapeHtml(tab.label)}</span>
                    <svg width="13" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 1.75 6 6.25l4.5-4.5"/></svg>
                  </summary>
                  <div class="ts-mobile-mega-acc__body">
                    ${(tab.columns || [])
                      .map(
                        (col) => `
                        <div style="margin-bottom:10px;">
                          <span style="display:block;font-size:0.68rem;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;color:var(--text-muted);margin-bottom:4px;">${escapeHtml(col.heading)}</span>
                          <div style="display:flex;flex-direction:column;gap:2px;">
                            ${(col.links || [])
                              .map(
                                (lnk) =>
                                  `<a href="${escapeHtml(resolveRouteHref(lnk.href))}" style="font-size:0.86rem;font-weight:${lnk.isStrong ? "700" : "500"};color:${lnk.isStrong ? "var(--bb-cobalt)" : "var(--text-secondary)"};padding:5px 0;">${escapeHtml(lnk.label)}</a>`
                              )
                              .join("")}
                          </div>
                        </div>`
                      )
                      .join("")}
                    ${
                      (tab.cards || []).length > 0
                        ? `
                        <div class="ts-mobile-mega-cards">
                          ${tab.cards
                            .slice(0, 2)
                            .map(
                              (card) => `
                              <a href="${escapeHtml(resolveRouteHref(card.href))}" class="ts-mobile-mega-card">
                                <img src="${escapeHtml(resolveAssetUrl(card.imageUrl))}" alt="${escapeHtml(card.title)}" loading="lazy" />
                                <span>${escapeHtml(card.title)}</span>
                              </a>`
                            )
                            .join("")}
                        </div>`
                        : ""
                    }
                  </div>
                </details>`;
              })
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

  // Lazy-load Visual Live Editor when ?edit=1 is present in URL
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("edit") === "1") {
      setTimeout(() => {
        import("./visual-editor.js?v=20261210e")
          .then((mod) => mod.initVisualEditor(cms))
          .catch((err) => console.error("[VisualEditor]", err));
      }, 150);
    }
  } catch {
    // Non-fatal
  }

  return { cms };
}
