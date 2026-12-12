/**
 * Thread & Stitch — Shop & Category Archive Controller
 * Supports ?category=, ?style=, ?q=, ?sort=, print method filter, and Grid/List view.
 */

import { getQueryParam, resolveAssetUrl, resolveRouteHref } from "../path-utils.js";
import { initStorefrontShell } from "../shell.js?v=20261211u";
import { bindProductCardEvents, escapeHtml, renderProductCard } from "../store.js?v=20261211l";

async function initShopPage() {
  const initialCategory = getQueryParam("category") || "";
  const initialStyle = getQueryParam("style") || "";
  const initialQuery = getQueryParam("q") || "";
  const initialSort = getQueryParam("sort") || "featured";

  const { cms } = await initStorefrontShell({
    activePage: "shop",
    seoContext: { categorySlug: initialCategory }
  });

  const main = document.getElementById("main-content");
  if (!main) return;

  const categories = [...(cms.categories || [])]
    .filter((c) => c.isVisible !== false)
    .sort((a, b) => (Number(a.displayOrder) || 99) - (Number(b.displayOrder) || 99));
  const allProducts = (cms.products || []).filter((p) => p.isVisible !== false);

  const state = {
    category: initialCategory,
    style: initialStyle,
    q: initialQuery,
    sort: initialSort,
    printMethod: "",
    view: "grid"
  };

  const allPrintMethods = Array.from(
    new Set(allProducts.flatMap((p) => (Array.isArray(p.printMethods) ? p.printMethods : [])))
  );

  function syncUrl() {
    const params = new URLSearchParams();
    if (state.category) params.set("category", state.category);
    if (state.style) params.set("style", state.style);
    if (state.q) params.set("q", state.q);
    if (state.sort && state.sort !== "featured") params.set("sort", state.sort);
    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}`;
    window.history.replaceState({}, "", nextUrl);
  }

  // Top-Level Collection Groups (Sublimation T-shirts, Corporate T-shirts, Caps & Gifts, Men, Women)
  const uniqueSubs = (arr) => Array.from(new Set(arr.filter(Boolean)));
  const shopCms = cms.pages?.shop || {};
  const COLLECTION_GROUPS = {
    "sublimation-t-shirts": {
      name: shopCms.sublimationTitle || "High Quality Sublimation T-Shirts",
      description:
        shopCms.sublimationDesc ||
        "Elevate your team's style with Thread & Stitch. Our sublimation printed T-shirts are perfect for sports clubs, schools, and cricket teams. With vibrant designs and superior quality, these T-shirts make a statement both on and off the field. Each T-shirt is meticulously crafted at our Homagama workshop using cutting-edge sublimation printing techniques, ensuring long-lasting color, comfort, and island-wide delivery.",
      slugs: ["sublimation-t-shirts", "sportswear", "t-shirts"],
      subcategories: uniqueSubs([
        ...(categories.find((c) => c.slug === "sublimation-t-shirts")?.subcategories || []),
        ...(categories.find((c) => c.slug === "sportswear")?.subcategories || [])
      ])
    },
    "corporate-t-shirts": {
      name: shopCms.corporateTitle || "Best Corporate T-Shirts",
      description:
        shopCms.corporateDesc ||
        "Transform your brand image with Thread & Stitch's corporate tees. Customized for schools and businesses from our Homagama workshop, our innovative and reliable T-shirt printing service in Sri Lanka ensures top quality. Stand out with custom logo decorating methods, trust us for uniform T-shirts that make brand evangelists, and enjoy island-wide delivery.",
      slugs: [
        "corporate-t-shirts",
        "polo-shirts",
        "t-shirts",
        "corporate-uniforms",
        "hoodies-sweatshirts"
      ],
      subcategories: uniqueSubs([
        ...(categories.find((c) => c.slug === "polo-shirts")?.subcategories || []),
        ...(categories.find((c) => c.slug === "t-shirts")?.subcategories || []),
        ...(categories.find((c) => c.slug === "corporate-uniforms")?.subcategories || []).slice(0, 3)
      ])
    },
    men: {
      name: "Men's Apparel Collection",
      description:
        "Crew neck single jersey T-shirts, 19-colour corporate pique polos, heavyweight oversized fits, hoodies, and athletic wear manufactured in Homagama.",
      slugs: [
        "men",
        "t-shirts",
        "polo-shirts",
        "hoodies-sweatshirts",
        "sportswear",
        "corporate-uniforms"
      ],
      subcategories: uniqueSubs([
        ...(categories.find((c) => c.slug === "t-shirts")?.subcategories || []),
        ...(categories.find((c) => c.slug === "polo-shirts")?.subcategories || []).slice(0, 2),
        ...(categories.find((c) => c.slug === "hoodies-sweatshirts")?.subcategories || []).slice(0, 1),
        ...(categories.find((c) => c.slug === "sportswear")?.subcategories || []).slice(0, 1)
      ])
    },
    women: {
      name: "Women's Apparel Collection",
      description:
        "Everyday combed cotton crew necks, smart collared pique polos, cozy brushed fleece hoodies, and custom team uniforms.",
      slugs: [
        "women",
        "t-shirts",
        "polo-shirts",
        "hoodies-sweatshirts",
        "sportswear",
        "corporate-uniforms"
      ],
      subcategories: uniqueSubs([
        ...(categories.find((c) => c.slug === "t-shirts")?.subcategories || []),
        ...(categories.find((c) => c.slug === "polo-shirts")?.subcategories || []).slice(0, 2),
        ...(categories.find((c) => c.slug === "hoodies-sweatshirts")?.subcategories || []).slice(0, 1),
        ...(categories.find((c) => c.slug === "sportswear")?.subcategories || []).slice(0, 1)
      ])
    },
    "caps-gifts": {
      name: "Caps & Corporate Gift Items",
      description:
        "Embroidered 6-panel cotton twill caps, promotional headwear, canvas tote bags, stainless flasks, and custom corporate merchandise.",
      slugs: ["caps-gifts", "caps", "gift-items"],
      subcategories: uniqueSubs([
        ...(categories.find((c) => c.slug === "caps")?.subcategories || []),
        ...(categories.find((c) => c.slug === "gift-items")?.subcategories || [])
      ])
    }
  };

  function getFilteredProducts() {
    let list = [...allProducts];

    if (state.category) {
      const group = COLLECTION_GROUPS[state.category];
      if (group) {
        const allowed = new Set(group.slugs);
        list = list.filter((p) => allowed.has(p.categorySlug));
      } else if (state.category === "corporate-uniforms") {
        const withPolos = list.filter(
          (p) => p.categorySlug === "corporate-uniforms" || p.categorySlug === "polo-shirts"
        );
        list = withPolos.length > 0 ? withPolos : list.filter((p) => p.categorySlug === state.category);
      } else {
        list = list.filter((p) => p.categorySlug === state.category);
      }
    }
    if (state.style) {
      const targetSlug = state.style.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      const needle = state.style.toLowerCase().replace(/-/g, " ").trim();
      const exactSub = list.filter((p) => {
        if (!p.subcategory) return false;
        const pSubSlug = String(p.subcategory).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
        return pSubSlug === targetSlug || String(p.subcategory).toLowerCase().trim() === needle;
      });
      if (exactSub.length > 0) {
        list = exactSub;
      } else {
        const matched = list.filter((p) => {
          const hay = `${p.title} ${p.subcategory || ""} ${p.shortDescription || ""} ${p.description || ""} ${p.fabric || ""}`.toLowerCase();
          return hay.includes(needle) || needle.split(" ").some((w) => w.length > 3 && hay.includes(w));
        });
        if (matched.length > 0) list = matched;
      }
    }
    if (state.printMethod) {
      list = list.filter(
        (p) => Array.isArray(p.printMethods) && p.printMethods.includes(state.printMethod)
      );
    }
    if (state.q) {
      const needle = state.q.toLowerCase().trim();
      list = list.filter((p) => {
        const hay = [
          p.title,
          p.slug,
          p.categorySlug,
          p.shortDescription,
          p.description,
          p.fabric,
          p.gsm,
          p.badge,
          ...(p.printMethods || []),
          ...(p.colors || []).map((c) => c.name)
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return hay.includes(needle);
      });
    }

    if (state.sort === "price-asc") {
      list.sort((a, b) => (Number(a.startingPriceLkr) || 0) - (Number(b.startingPriceLkr) || 0));
    } else if (state.sort === "price-desc") {
      list.sort((a, b) => (Number(b.startingPriceLkr) || 0) - (Number(a.startingPriceLkr) || 0));
    } else if (state.sort === "moq-asc") {
      list.sort((a, b) => (Number(a.moq) || 0) - (Number(b.moq) || 0));
    } else {
      list.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }
    return list;
  }

  function render() {
    let activeCat = categories.find((c) => c.slug === state.category) || null;
    if (!activeCat && state.category && COLLECTION_GROUPS[state.category]) {
      const grp = COLLECTION_GROUPS[state.category];
      activeCat = {
        id: `group-${state.category}`,
        slug: state.category,
        name: grp.name,
        description: grp.description,
        imageUrl: "",
        subcategories: grp.subcategories || []
      };
    }
    if (!activeCat && state.category) {
      const navMatch = (cms.navigation?.mainCategories || []).find((m) => m.slug === state.category);
      if (navMatch) {
        activeCat = {
          id: navMatch.id || navMatch.slug,
          slug: navMatch.slug,
          name: navMatch.label,
          description: `Browse ${navMatch.label} custom apparel and promotional products.`,
          imageUrl: "",
          subcategories: (navMatch.subcategories || []).map((s) => s.label).filter(Boolean)
        };
      }
    }
    const filtered = getFilteredProducts();
    const bannerImg = activeCat?.imageUrl || cms.homeSections?.midPageCtaBanner?.backgroundImageUrl || "";
    const heading = activeCat
      ? activeCat.name
      : cms.homeSections?.categoriesHeading?.heading || "Apparel & Merchandise Catalog";
    const description = activeCat
      ? activeCat.description
      : cms.homeSections?.categoriesHeading?.subtitle || "";

    document.title = activeCat?.seoTitle || `${heading} | ${cms.siteSettings?.brandName || "Thread & Stitch"}`;

    const isCorporateView = ["corporate-t-shirts", "corporate-uniforms", "polo-shirts"].includes(state.category);
    const customShopBanner = isCorporateView
      ? cms.pages?.shop?.corporateBannerImageUrl || "/images/banners/corporate-top-banner.jpg"
      : cms.pages?.shop?.bannerImageUrl || "/images/banners/shop-top-banner.jpg";
    const collageImages = categories
      .map((c) => ({ url: c.imageUrl, alt: c.imageAlt || c.name }))
      .filter((c) => c.url)
      .slice(0, 7);

    main.innerHTML = `
      <!-- Top Shop Banner (Admin-Managed Single Banner 1600x260 or 7-Tile Collage Fallback) -->
      <section class="ts-shop-collage-strip" aria-label="${escapeHtml(heading)}">
        ${
          customShopBanner
            ? `<div style="width:100%;overflow:hidden;background:#06142B;">
                <img
                  src="${escapeHtml(resolveAssetUrl(customShopBanner))}"
                  alt="${escapeHtml(heading)}"
                  data-cms-path="pages.shop.bannerImageUrl"
                  data-cms-type="image"
                  data-cms-label="Shop Top Banner (Recommended: 1600 × 260 px)"
                  style="width:100%;height:auto;max-height:260px;object-fit:cover;display:block;"
                />
              </div>`
            : `<div class="ts-shop-collage-grid">
                ${collageImages
                  .map(
                    (img) =>
                      `<div class="ts-shop-collage-tile"><img src="${escapeHtml(resolveAssetUrl(img.url))}" alt="${escapeHtml(img.alt)}" loading="lazy" /></div>`
                  )
                  .join("")}
              </div>`
        }
      </section>

      <section class="section-pad section-white">
        <div class="container-page">
          <div class="ts-shop-layout">
            <!-- Sidebar Filters (tshirt.lk Sky-Blue CATEGORY Box) -->
            <aside class="ts-shop-sidebar" aria-label="Catalog Filters">
              <div class="ts-shop-cat-box">
                <h2 class="ts-shop-cat-box__title">CATEGORY</h2>
                <div class="ts-shop-cat-box__divider" aria-hidden="true"></div>
                <ul class="ts-shop-cat-list">
                  <li>
                    <button type="button" class="ts-shop-cat-check ${!state.category ? "is-checked" : ""}" data-filter-cat="">
                      <span class="ts-shop-checkbox" aria-hidden="true">${!state.category ? "✓" : ""}</span>
                      <span>All Categories</span>
                    </button>
                  </li>
                  ${categories
                    .map((cat) => {
                      const active = state.category === cat.slug;
                      return `
                        <li>
                          <button type="button" class="ts-shop-cat-check ${active ? "is-checked" : ""}" data-filter-cat="${escapeHtml(cat.slug)}">
                            <span class="ts-shop-checkbox" aria-hidden="true">${active ? "✓" : ""}</span>
                            <span>${escapeHtml(cat.name)}</span>
                          </button>
                        </li>`;
                    })
                    .join("")}
                </ul>
              </div>

              <div class="ts-filter-group" style="margin-top:18px;">
                <h3>Search Catalog</h3>
                <form id="shop-search-form" style="display:flex;gap:6px;">
                  <input type="search" id="shop-search-input" class="ts-input" value="${escapeHtml(state.q)}" placeholder="Search tees, polos, GSM..." />
                  <button type="submit" class="btn btn-primary btn-sm">Go</button>
                </form>
              </div>

              ${
                allPrintMethods.length > 0
                  ? `
                  <div class="ts-filter-group">
                    <h3>Branding Method</h3>
                    <div style="display:flex;flex-wrap:wrap;gap:6px;">
                      <button type="button" class="ts-pill-btn ${!state.printMethod ? "is-active" : ""}" data-filter-print="">All</button>
                      ${allPrintMethods
                        .map(
                          (pm) =>
                            `<button type="button" class="ts-pill-btn ${state.printMethod === pm ? "is-active" : ""}" data-filter-print="${escapeHtml(pm)}">${escapeHtml(pm)}</button>`
                        )
                        .join("")}
                    </div>
                  </div>`
                  : ""
              }

              <div class="ts-card ts-card--navy dark-surface" style="padding:18px;">
                <span class="bb-eyebrow-dark" style="margin-bottom:8px;">Bulk Tiers</span>
                <h3 class="heading-h3" style="color:#fff;margin-bottom:8px;">Need 50+ Custom Pieces?</h3>
                <p style="font-size:0.82rem;color:var(--text-on-dark-body);margin:0 0 14px;">${escapeHtml(cms.pages?.customOrders?.bulkTiersNote || "")}</p>
                <a href="${escapeHtml(resolveRouteHref("/get-a-quote"))}" class="btn btn-white btn-sm btn-block">Request Bulk Quote</a>
              </div>
            </aside>

            <!-- Product Grid Column -->
            <div style="min-width:0;">
              ${
                activeCat && Array.isArray(activeCat.subcategories) && activeCat.subcategories.length > 0
                  ? `
                  <div class="ts-pills-row">
                    <button type="button" class="ts-pill-btn ${!state.style ? "is-active" : ""}" data-filter-style="">All ${escapeHtml(activeCat.name)}</button>
                    ${activeCat.subcategories
                      .map((sub) => {
                        const slug = sub.toLowerCase().replace(/[^a-z0-9]+/g, "-");
                        const active = state.style.toLowerCase() === slug || state.style.toLowerCase() === sub.toLowerCase();
                        return `<button type="button" class="ts-pill-btn ${active ? "is-active" : ""}" data-filter-style="${escapeHtml(sub)}">${escapeHtml(sub)}</button>`;
                      })
                      .join("")}
                  </div>`
                  : ""
              }

              <div class="ts-shop-toolbar">
                <div style="font-size:0.875rem;font-weight:600;color:var(--bb-navy-deep);">
                  Showing <span class="font-mono">${filtered.length}</span> ${filtered.length === 1 ? "product" : "products"}
                  ${state.q ? ` for “${escapeHtml(state.q)}”` : ""}
                </div>
                <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                  <label for="shop-sort-select" class="sr-only">Sort products</label>
                  <select id="shop-sort-select" class="ts-select" style="width:auto;min-height:40px;padding:6px 12px;font-size:0.85rem;">
                    <option value="featured" ${state.sort === "featured" ? "selected" : ""}>Sort: Featured</option>
                    <option value="price-asc" ${state.sort === "price-asc" ? "selected" : ""}>Price: Low to High</option>
                    <option value="price-desc" ${state.sort === "price-desc" ? "selected" : ""}>Price: High to Low</option>
                    <option value="moq-asc" ${state.sort === "moq-asc" ? "selected" : ""}>Lowest MOQ First</option>
                  </select>
                  <div style="display:inline-flex;gap:4px;">
                    <button type="button" class="btn btn-sm ${state.view === "grid" ? "btn-primary" : "btn-subtle"}" data-view="grid" aria-label="Grid view">Grid</button>
                    <button type="button" class="btn btn-sm ${state.view === "list" ? "btn-primary" : "btn-subtle"}" data-view="list" aria-label="List view">List</button>
                  </div>
                </div>
              </div>

              ${
                filtered.length > 0
                  ? `
                  <div class="ts-product-grid--3 ${state.view === "list" ? "ts-product-grid--list" : ""}" id="shop-products-grid">
                    ${filtered.map((p) => renderProductCard(p, cms)).join("")}
                  </div>`
                  : `
                  <div class="ts-card" style="text-align:center;padding:48px 20px;">
                    <h2 class="heading-h3" style="margin-bottom:8px;">No matching garments found</h2>
                    <p class="text-muted" style="margin:0 0 18px;">Try clearing your filters or request a custom manufacturing quote directly from our Homagama workshop.</p>
                    <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                      <button type="button" id="shop-reset-filters" class="btn btn-primary btn-sm">Reset Filters</button>
                      <a href="${escapeHtml(resolveRouteHref("/get-a-quote"))}" class="btn btn-outline-navy btn-sm">Get Custom Quote</a>
                    </div>
                  </div>`
              }
            </div>
          </div>
        </div>
      </section>
    `;

    bindProductCardEvents(document.getElementById("shop-products-grid"), cms);

    document.getElementById("shop-search-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      state.q = document.getElementById("shop-search-input")?.value || "";
      syncUrl();
      render();
    });

    main.querySelectorAll("[data-filter-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.getAttribute("data-filter-cat") || "";
        state.style = "";
        syncUrl();
        render();
      });
    });

    main.querySelectorAll("[data-filter-style]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.style = btn.getAttribute("data-filter-style") || "";
        syncUrl();
        render();
      });
    });

    main.querySelectorAll("[data-filter-print]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.printMethod = btn.getAttribute("data-filter-print") || "";
        render();
      });
    });

    document.getElementById("shop-sort-select")?.addEventListener("change", (e) => {
      state.sort = e.target.value;
      syncUrl();
      render();
    });

    main.querySelectorAll("[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.view = btn.getAttribute("data-view");
        render();
      });
    });

    document.getElementById("shop-reset-filters")?.addEventListener("click", () => {
      state.category = "";
      state.style = "";
      state.q = "";
      state.printMethod = "";
      state.sort = "featured";
      syncUrl();
      render();
    });
  }

  render();
}

initShopPage().catch((err) => console.error("[ShopPage]", err));
