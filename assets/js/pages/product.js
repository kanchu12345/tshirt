/**
 * Thread & Stitch — Product Detail Page Controller
 * Supports ?slug=, per-color swatch image switching (color.imageUrl || product.imageUrl),
 * gallery thumbnails, size selector, Add to Bag, WhatsApp inquiry, and Quote link.
 */

import { buildWhatsAppUrl, formatLkr } from "../format.js";
import { getQueryParam, resolveAssetUrl, resolveRouteHref } from "../path-utils.js";
import { initStorefrontShell } from "../shell.js";
import {
  addToCart,
  bindProductCardEvents,
  escapeHtml,
  openCartDrawer,
  openSizeGuideModal,
  renderProductCard
} from "../store.js";

async function initProductPage() {
  const slug = getQueryParam("slug") || "";
  const { cms } = await initStorefrontShell({
    activePage: "product",
    seoContext: { productSlug: slug }
  });

  const main = document.getElementById("main-content");
  if (!main) return;

  const products = (cms.products || []).filter((p) => p.isVisible !== false);
  const product = products.find((p) => p.slug === slug) || products[0] || null;
  const productIndex = product ? (cms.products || []).findIndex((p) => p.slug === product.slug) : -1;

  if (!product) {
    main.innerHTML = `
      <section class="section-pad">
        <div class="container-page" style="text-align:center;">
          <h1 class="heading-h1">Product Not Found</h1>
          <p class="text-muted" style="margin:12px 0 24px;">The product you requested is unavailable.</p>
          <a href="${escapeHtml(resolveRouteHref("/shop"))}" class="btn btn-primary">Return to Catalog</a>
        </div>
      </section>
    `;
    return;
  }

  const s = cms.siteSettings || {};
  const symbol = s.currencySymbol || "Rs.";
  const category = (cms.categories || []).find((c) => c.slug === product.categorySlug);
  const colors = Array.isArray(product.colors) ? product.colors : [];
  const sizes = Array.isArray(product.sizes) && product.sizes.length ? product.sizes : ["M"];

  // Build deduplicated gallery list starting with product primary + color images + galleryImages
  const rawGallery = Array.from(
    new Set(
      [
        product.imageUrl,
        ...colors.map((c) => c.imageUrl).filter(Boolean),
        ...(Array.isArray(product.galleryImages) ? product.galleryImages : [])
      ].filter(Boolean)
    )
  );

  let selectedColorIdx = 0;
  let selectedSize = sizes.includes("M") ? "M" : sizes[0];
  let activeImageRaw = colors[0]?.imageUrl || product.imageUrl || rawGallery[0] || "";
  let quantity = 1;

  document.title = `${product.title} | ${s.brandName || "Thread & Stitch"}`;

  const related = products
    .filter((p) => p.slug !== product.slug)
    .sort((a, b) => Number(b.categorySlug === product.categorySlug) - Number(a.categorySlug === product.categorySlug))
    .slice(0, 4);

  function render() {
    const activeColor = colors[selectedColorIdx] || null;
    const waText = `Hi ${s.brandName || "Thread & Stitch"}, I'm interested in "${product.title}" (${activeColor?.name || "Standard"}, Size ${selectedSize}, Qty ${quantity}). Please share availability and branding pricing.`;
    const waHref = buildWhatsAppUrl(waText, s.whatsappInternational);
    const quoteHref = resolveRouteHref(
      `/get-a-quote?product=${encodeURIComponent(product.slug)}&category=${encodeURIComponent(product.categorySlug || "")}`
    );

    main.innerHTML = `
      <section class="section-white" style="border-bottom:1px solid var(--border-subtle);padding-block:14px;">
        <div class="container-page">
          <nav class="ts-breadcrumbs" style="color:var(--text-muted);margin:0;" aria-label="Breadcrumb">
            <a href="${escapeHtml(resolveRouteHref("/"))}">Home</a>
            <span aria-hidden="true">/</span>
            <a href="${escapeHtml(resolveRouteHref("/shop"))}">Shop</a>
            ${
              category
                ? `<span aria-hidden="true">/</span><a href="${escapeHtml(resolveRouteHref(`/shop/${category.slug}`))}">${escapeHtml(category.name)}</a>`
                : ""
            }
            <span aria-hidden="true">/</span>
            <span style="color:var(--bb-navy-deep);font-weight:600;">${escapeHtml(product.title)}</span>
          </nav>
        </div>
      </section>

      <section class="section-pad section-white">
        <div class="container-page">
          <div class="ts-pdp-grid">
            <!-- Left: Gallery -->
            <div>
              <div class="ts-pdp-main-img-wrap">
                <img
                  id="pdp-main-img"
                  class="ts-pdp-main-img"
                  ${productIndex >= 0 ? `data-cms-path="products.${productIndex}.imageUrl" data-cms-type="image" data-cms-label="Product Main Photo"` : ""}
                  src="${escapeHtml(resolveAssetUrl(activeImageRaw))}"
                  alt="${escapeHtml(product.imageAlt || product.title)}${activeColor ? ` - ${escapeHtml(activeColor.name)}` : ""}"
                />
              </div>
              ${
                rawGallery.length > 1
                  ? `
                  <div class="ts-pdp-thumbs" role="list" aria-label="Product gallery thumbnails">
                    ${rawGallery
                      .map(
                        (imgRaw, idx) => `
                        <button
                          type="button"
                          class="ts-pdp-thumb ${imgRaw === activeImageRaw ? "is-active" : ""}"
                          data-thumb-raw="${escapeHtml(imgRaw)}"
                          aria-label="View image ${idx + 1}"
                        >
                          <img src="${escapeHtml(resolveAssetUrl(imgRaw))}" alt="${escapeHtml(product.title)} view ${idx + 1}" loading="lazy" />
                        </button>`
                      )
                      .join("")}
                  </div>`
                  : ""
              }
            </div>

            <!-- Right: Product Info, Swatches, Sizes & CTAs -->
            <div>
              <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px;">
                ${category ? `<span class="bb-eyebrow-light">${escapeHtml(category.name)}</span>` : ""}
                ${product.badge ? `<span class="admin-badge admin-badge--new" ${productIndex >= 0 ? `data-cms-path="products.${productIndex}.badge" data-cms-label="Product Badge"` : ""}>${escapeHtml(product.badge)}</span>` : ""}
              </div>

              <h1 class="heading-h1" ${productIndex >= 0 ? `data-cms-path="products.${productIndex}.title" data-cms-label="Product Title"` : ""}>${escapeHtml(product.title)}</h1>

              <div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:14px;margin-top:14px;">
                <span class="font-mono" style="font-size:1.75rem;font-weight:800;color:var(--bb-cobalt);" ${productIndex >= 0 ? `data-cms-path="products.${productIndex}.startingPriceLkr" data-cms-label="Starting Price (LKR Number)"` : ""}>${escapeHtml(formatLkr(product.startingPriceLkr, symbol))}</span>
                ${Number(product.moq) > 0 ? `<span class="font-mono text-muted" style="font-size:0.85rem;">Min Order: ${escapeHtml(product.moq)} pcs</span>` : ""}
                ${Number(product.maxOrderQty) > 0 ? `<span class="font-mono text-muted" style="font-size:0.85rem;">Max Order: ${escapeHtml(product.maxOrderQty)} pcs</span>` : ""}
              </div>

              <p class="text-secondary" style="margin:14px 0 0;line-height:1.65;" ${productIndex >= 0 ? `data-cms-path="products.${productIndex}.description" data-cms-label="Product Description"` : ""}>${escapeHtml(product.description || product.shortDescription || "")}</p>

              <!-- Color Swatches -->
              ${
                colors.length > 0
                  ? `
                  <div style="margin-top:20px;">
                    <div style="font-family:var(--font-display);font-size:0.875rem;font-weight:700;margin-bottom:8px;">
                      Colour (${colors.length} options): <span style="color:var(--bb-cobalt);">${escapeHtml(activeColor?.name || "")}</span>
                    </div>
                    <div class="ts-swatches" style="gap:8px;">
                      ${colors
                        .map(
                          (c, idx) => `
                          <button
                            type="button"
                            class="ts-swatch-btn ${idx === selectedColorIdx ? "is-active" : ""}"
                            data-pdp-color="${idx}"
                            style="width:32px;height:32px;"
                            title="${escapeHtml(c.name)}"
                            aria-label="Select colour ${escapeHtml(c.name)}"
                            aria-pressed="${idx === selectedColorIdx ? "true" : "false"}"
                          >
                            <span class="ts-swatch-fill" style="background-color:${escapeHtml(c.hex || "#06142B")};"></span>
                          </button>`
                        )
                        .join("")}
                    </div>
                  </div>`
                  : ""
              }

              <!-- Size Selector -->
              <div style="margin-top:20px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <span style="font-family:var(--font-display);font-size:0.875rem;font-weight:700;">
                    Size: <span style="color:var(--bb-cobalt);">${escapeHtml(selectedSize)}</span>
                  </span>
                  <button type="button" id="pdp-size-guide" style="border:0;background:none;color:var(--bb-cobalt);font-size:0.85rem;font-weight:700;text-decoration:underline;">
                    Size Guide (cm / in)
                  </button>
                </div>
                <div class="ts-size-grid">
                  ${sizes
                    .map(
                      (sz) => `
                      <button type="button" class="ts-size-btn ${sz === selectedSize ? "is-active" : ""}" data-pdp-size="${escapeHtml(sz)}">${escapeHtml(sz)}</button>`
                    )
                    .join("")}
                </div>
              </div>

              <!-- Quantity + Add to Bag -->
              <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:24px;align-items:center;">
                <div class="ts-qty-stepper">
                  <button type="button" id="pdp-dec" aria-label="Decrease quantity">−</button>
                  <input type="number" id="pdp-qty" min="1" value="${quantity}" aria-label="Quantity" />
                  <button type="button" id="pdp-inc" aria-label="Increase quantity">+</button>
                </div>
                <button type="button" id="pdp-add-btn" class="btn btn-primary btn-lg" style="flex:1;min-width:180px;">Add to Bag</button>
              </div>

              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px;">
                <a href="${escapeHtml(quoteHref)}" class="btn btn-outline-navy">Request Bulk Quote</a>
                <a href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">Order on WhatsApp</a>
              </div>

              <!-- Specification Table -->
              <table class="ts-spec-table" aria-label="Product Specifications">
                <tbody>
                  <tr><th>Fabric</th><td>${escapeHtml(product.fabric || "—")}</td></tr>
                  <tr><th>Weight / GSM</th><td class="font-mono">${escapeHtml(product.gsm || "—")}</td></tr>
                  ${Number(product.moq) > 0 ? `<tr><th>Minimum Order Qty</th><td class="font-mono">${escapeHtml(product.moq)} pieces</td></tr>` : ""}
                  ${Number(product.maxOrderQty) > 0 ? `<tr><th>Maximum Order Qty</th><td class="font-mono">${escapeHtml(product.maxOrderQty)} pieces</td></tr>` : ""}
                  <tr><th>Branding Options</th><td>${escapeHtml((product.printMethods || []).join(", ") || "Screen Printing, DTF, Embroidery")}</td></tr>
                  <tr><th>Available Sizes</th><td>${escapeHtml(sizes.join(", "))}</td></tr>
                  <tr><th>Dispatch &amp; Pickup</th><td>${escapeHtml(s.address || "Homagama, Sri Lanka")} · ${escapeHtml(s.shipping?.colomboTimeline || "1-2 days")}</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      ${
        related.length > 0
          ? `
          <section class="section-pad section-ice">
            <div class="container-page">
              <div class="section-header-row">
                <h2 class="heading-h2">Related Apparel</h2>
                <a href="${escapeHtml(resolveRouteHref("/shop"))}" class="btn btn-outline-navy btn-sm">Browse All →</a>
              </div>
              <div class="ts-product-grid" id="pdp-related-grid">
                ${related.map((p) => renderProductCard(p, cms)).join("")}
              </div>
            </div>
          </section>`
          : ""
      }
    `;

    bindProductCardEvents(document.getElementById("pdp-related-grid"), cms);

    main.querySelectorAll("[data-pdp-color]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedColorIdx = Number(btn.getAttribute("data-pdp-color"));
        const chosen = colors[selectedColorIdx];
        activeImageRaw = chosen?.imageUrl || product.imageUrl || activeImageRaw;
        render();
      });
    });

    main.querySelectorAll("[data-thumb-raw]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeImageRaw = btn.getAttribute("data-thumb-raw") || activeImageRaw;
        render();
      });
    });

    main.querySelectorAll("[data-pdp-size]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedSize = btn.getAttribute("data-pdp-size");
        render();
      });
    });

    const maxQ = Number(product.maxOrderQty) > 0 ? Number(product.maxOrderQty) : Infinity;
    document.getElementById("pdp-dec")?.addEventListener("click", () => {
      quantity = Math.max(1, quantity - 1);
      render();
    });
    document.getElementById("pdp-inc")?.addEventListener("click", () => {
      quantity = Math.min(maxQ, quantity + 1);
      render();
    });
    document.getElementById("pdp-qty")?.addEventListener("change", (e) => {
      quantity = Math.min(maxQ, Math.max(1, Number(e.target.value) || 1));
      render();
    });
    document.getElementById("pdp-size-guide")?.addEventListener("click", () => {
      openSizeGuideModal(cms);
    });
    document.getElementById("pdp-add-btn")?.addEventListener("click", () => {
      addToCart({
        product,
        color: activeColor?.name || "Standard",
        size: selectedSize,
        quantity,
        imageUrl: activeColor?.imageUrl || activeImageRaw || product.imageUrl
      });
      openCartDrawer(cms);
    });
  }

  render();
}

initProductPage().catch((err) => console.error("[ProductPage]", err));
