/**
 * Thread & Stitch — Shop & Category Archive Controller
 * Supports ?category=, ?style=, ?q=, ?sort=, print method filter, and Grid/List view.
 */

import { getQueryParam, resolveAssetUrl, resolveRouteHref } from "../path-utils.js";
import { initStorefrontShell } from "../shell.js";
import { bindProductCardEvents, escapeHtml, renderProductCard } from "../store.js";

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

  function getFilteredProducts() {
    let list = [...allProducts];

    if (state.category) {
      list = list.filter((p) => p.categorySlug === state.category);
    }
    if (state.style) {
      const needle = state.style.toLowerCase().replace(/-/g, " ");
      const matched = list.filter((p) => {
        const hay = `${p.title} ${p.shortDescription || ""} ${p.description || ""} ${p.fabric || ""}`.toLowerCase();
        return hay.includes(needle) || needle.split(" ").some((w) => w.length > 3 && hay.includes(w));
      });
      if (matched.length > 0) list = matched;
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
    const activeCat = categories.find((c) => c.slug === state.category) || null;
    const filtered = getFilteredProducts();
    const bannerImg = activeCat?.imageUrl || cms.homeSections?.midPageCtaBanner?.backgroundImageUrl || "";
    const heading = activeCat
      ? activeCat.name
      : cms.homeSections?.categoriesHeading?.heading || "Apparel & Merchandise Catalog";
    const description = activeCat
      ? activeCat.description
      : cms.homeSections?.categoriesHeading?.subtitle || "";

    document.title = activeCat?.seoTitle || `${heading} | ${cms.siteSettings?.brandName || "Thread & Stitch"}`;

    main.innerHTML = `
      <section class="ts-page-hero dark-surface">
        ${bannerImg ? `<img class="ts-page-hero__bg" src="${escapeHtml(resolveAssetUrl(bannerImg))}" alt="${escapeHtml(activeCat?.imageAlt || heading)}" />` : ""}
        <div class="container-page ts-page-hero__inner">
          <nav class="ts-breadcrumbs" aria-label="Breadcrumb">
            <a href="${escapeHtml(resolveRouteHref("/"))}">Home</a>
            <span aria-hidden="true">/</span>
            <a href="${escapeHtml(resolveRouteHref("/shop"))}">Shop</a>
            ${activeCat ? `<span aria-hidden="true">/</span><span>${escapeHtml(activeCat.name)}</span>` : ""}
          </nav>
          <span class="bb-eyebrow-dark">${escapeHtml(cms.homeSections?.categoriesHeading?.eyebrow || "Product Catalog")}</span>
          <h1 class="heading-h1">${escapeHtml(heading)}</h1>
          ${description ? `<p>${escapeHtml(description)}</p>` : ""}
        </div>
      </section>

      <section class="section-pad section-ice">
        <div class="container-page">
          <div class="ts-shop-layout">
            <!-- Sidebar Filters -->
            <aside class="ts-shop-sidebar" aria-label="Catalog Filters">
              <div class="ts-filter-group">
                <h3>Search Catalog</h3>
                <form id="shop-search-form" style="display:flex;gap:6px;">
                  <input type="search" id="shop-search-input" class="ts-input" value="${escapeHtml(state.q)}" placeholder="Search tees, polos, GSM..." />
                  <button type="submit" class="btn btn-primary btn-sm">Go</button>
                </form>
              </div>

              <div class="ts-filter-group">
                <h3>Categories</h3>
                <ul class="ts-filter-list">
                  <li>
                    <button type="button" class="ts-filter-link ${!state.category ? "is-active" : ""}" data-filter-cat="" style="width:100%;border:0;background:${!state.category ? "var(--bb-ice)" : "transparent"};text-align:left;">
                      <span>All Categories</span>
                      <span class="font-mono">${allProducts.length}</span>
                    </button>
                  </li>
                  ${categories
                    .map((cat) => {
                      const count = allProducts.filter((p) => p.categorySlug === cat.slug).length;
                      const active = state.category === cat.slug;
                      return `
                        <li>
                          <button type="button" class="ts-filter-link ${active ? "is-active" : ""}" data-filter-cat="${escapeHtml(cat.slug)}" style="width:100%;border:0;background:${active ? "var(--bb-ice)" : "transparent"};text-align:left;">
                            <span>${escapeHtml(cat.name)}</span>
                            <span class="font-mono">${count}</span>
                          </button>
                        </li>`;
                    })
                    .join("")}
                </ul>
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
