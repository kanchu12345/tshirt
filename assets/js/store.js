/**
 * Thread & Stitch — Storefront Runtime State, Cart, Modals, Toasts & Product Cards
 */

import { buildWhatsAppUrl, formatLkr } from "./format.js";
import { resolveAssetUrl, resolveRouteHref } from "./path-utils.js";

export const CART_STORAGE_KEY = "thread_and_stitch_cart_v1";

const cartListeners = new Set();

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function makeCartItemKey(slug, color, size) {
  return `${slug}__${String(color || "Standard").trim()}__${String(size || "M").trim()}`;
}

export function getCartItems() {
  try {
    if (typeof localStorage === "undefined") return [];
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCartItems(items) {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    }
  } catch {
    // Ignore storage quota errors
  }
  const totals = getCartTotals(items);
  for (const fn of cartListeners) {
    try {
      fn(items, totals);
    } catch {
      // Ignore subscriber errors
    }
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ts:cart-changed", { detail: { items, totals } }));
  }
}

export function subscribeCart(listener) {
  if (typeof listener !== "function") return () => {};
  cartListeners.add(listener);
  return () => cartListeners.delete(listener);
}

export function getCartTotals(items = getCartItems()) {
  let count = 0;
  let subtotalLkr = 0;
  for (const item of items) {
    const qty = Math.max(1, Number(item.quantity) || 1);
    const unit = Math.max(0, Number(item.unitPriceLkr) || 0);
    count += qty;
    subtotalLkr += qty * unit;
  }
  return { count, subtotalLkr };
}

export function addToCart({
  product,
  color,
  size,
  quantity = 1,
  imageUrl
}) {
  if (!product || !product.slug) return [];
  const maxAllowed = Number(product.maxOrderQty) > 0 ? Number(product.maxOrderQty) : Infinity;
  const qty = Math.min(maxAllowed, Math.max(1, Math.round(Number(quantity) || 1)));
  const chosenColor = color || product.colors?.[0]?.name || "Standard";
  const chosenSize = size || product.sizes?.[2] || product.sizes?.[0] || "M";
  const colorObj = (product.colors || []).find((c) => c.name === chosenColor);
  const resolvedImage = imageUrl || colorObj?.imageUrl || product.imageUrl || "";

  const key = makeCartItemKey(product.slug, chosenColor, chosenSize);
  const items = getCartItems();
  const idx = items.findIndex((i) => i.key === key);

  if (idx >= 0) {
    const combined = (Number(items[idx].quantity) || 1) + qty;
    const capped = Math.min(maxAllowed, combined);
    items[idx] = {
      ...items[idx],
      quantity: capped,
      maxOrderQty: Number(product.maxOrderQty) > 0 ? Number(product.maxOrderQty) : undefined,
      imageUrl: resolvedImage || items[idx].imageUrl
    };
    if (combined > maxAllowed) {
      writeCartItems(items);
      showToast(`Maximum order limit (${maxAllowed} pcs) reached for ${product.title}`, "info");
      return items;
    }
  } else {
    items.push({
      key,
      id: product.id || product.slug,
      slug: product.slug,
      title: product.title,
      categorySlug: product.categorySlug || "",
      color: chosenColor,
      size: chosenSize,
      quantity: qty,
      maxOrderQty: Number(product.maxOrderQty) > 0 ? Number(product.maxOrderQty) : undefined,
      unitPriceLkr: Number(product.startingPriceLkr) || 0,
      gsm: product.gsm || "",
      fabric: product.fabric || "",
      imageUrl: resolvedImage
    });
  }

  writeCartItems(items);
  showToast(`Added ${product.title} (${chosenColor} / ${chosenSize}) to bag`, "success");
  return items;
}

export function updateCartItemQty(key, nextQty) {
  const qty = Math.round(Number(nextQty) || 0);
  const items = getCartItems();
  if (qty <= 0) {
    return removeCartItem(key);
  }
  const updated = items.map((item) => {
    if (item.key !== key) return item;
    const cap = Number(item.maxOrderQty) > 0 ? Number(item.maxOrderQty) : Infinity;
    if (qty > cap) {
      showToast(`Maximum order quantity is ${cap} pcs.`, "info");
    }
    return { ...item, quantity: Math.min(cap, qty) };
  });
  writeCartItems(updated);
  return updated;
}

export function removeCartItem(key) {
  const items = getCartItems().filter((item) => item.key !== key);
  writeCartItems(items);
  return items;
}

export function clearCart() {
  writeCartItems([]);
}

/**
 * Displays a transient notification toast in the top-right stack.
 */
export function showToast(message, type = "info", durationMs = 3400) {
  if (typeof document === "undefined") return;
  let stack = document.getElementById("ts-toast-stack");
  if (!stack) {
    stack = document.createElement("div");
    stack.id = "ts-toast-stack";
    stack.className = "ts-toast-stack";
    stack.setAttribute("role", "status");
    stack.setAttribute("aria-live", "polite");
    document.body.appendChild(stack);
  }
  const el = document.createElement("div");
  el.className = `ts-toast ts-toast--${type}`;
  el.textContent = String(message || "");
  stack.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, durationMs);
}

/**
 * Returns the primary image URL for a given product and color index.
 */
export function getProductColorImage(product, colorIndex = 0) {
  const color = product?.colors?.[colorIndex];
  return color?.imageUrl || product?.imageUrl || product?.galleryImages?.[0] || "";
}

/**
 * Renders a reusable storefront Product Card with interactive per-color swatch switching.
 */
export function renderProductCard(product, cms, { showCategoryName = true } = {}) {
  const symbol = cms?.siteSettings?.currencySymbol || "Rs.";
  const category = (cms?.categories || []).find((c) => c.slug === product.categorySlug);
  const colors = Array.isArray(product.colors) ? product.colors : [];
  const firstColor = colors[0] || null;
  const initialRawImg = firstColor?.imageUrl || product.imageUrl || "";
  const initialImg = resolveAssetUrl(initialRawImg);
  const productHref = resolveRouteHref(`/products/${product.slug}`);
  const quoteHref = resolveRouteHref(`/get-a-quote?product=${encodeURIComponent(product.slug)}`);

  const visibleSwatches = colors.slice(0, 7);
  const extraCount = Math.max(0, colors.length - visibleSwatches.length);

  return `
    <article class="ts-product-card" data-product-slug="${escapeHtml(product.slug)}" data-active-color-idx="0">
      <div class="ts-product-card__media">
        <a href="${escapeHtml(productHref)}" aria-label="${escapeHtml(product.title)}">
          <img
            class="ts-product-card__img"
            src="${escapeHtml(initialImg)}"
            alt="${escapeHtml(product.imageAlt || product.title)}"
            loading="lazy"
          />
        </a>
        ${product.badge ? `<span class="ts-product-card__badge">${escapeHtml(product.badge)}</span>` : ""}
        ${Number(product.moq) > 0 ? `<span class="ts-product-card__moq">MOQ ${escapeHtml(product.moq)}</span>` : ""}
      </div>
      <div class="ts-product-card__body">
        <div class="ts-product-card__meta">
          <span>${escapeHtml(showCategoryName && category ? category.name : product.categorySlug || "")}</span>
          ${product.gsm ? `<span class="ts-product-card__gsm">${escapeHtml(product.gsm)}</span>` : ""}
        </div>
        <h3 class="ts-product-card__title">
          <a href="${escapeHtml(productHref)}">${escapeHtml(product.title)}</a>
        </h3>
        <p class="ts-product-card__desc">${escapeHtml(product.shortDescription || "")}</p>

        ${
          colors.length > 0
            ? `
            <div class="ts-swatches" role="group" aria-label="Available colours for ${escapeHtml(product.title)}">
              ${visibleSwatches
                .map(
                  (c, idx) => `
                  <button
                    type="button"
                    class="ts-swatch-btn ${idx === 0 ? "is-active" : ""}"
                    data-swatch-idx="${idx}"
                    data-color-name="${escapeHtml(c.name)}"
                    data-color-img="${escapeHtml(resolveAssetUrl(c.imageUrl || product.imageUrl || ""))}"
                    title="${escapeHtml(c.name)}"
                    aria-label="Select colour ${escapeHtml(c.name)}"
                    aria-pressed="${idx === 0 ? "true" : "false"}"
                  >
                    <span class="ts-swatch-fill" style="background-color: ${escapeHtml(c.hex || "#06142B")};"></span>
                  </button>`
                )
                .join("")}
              ${extraCount > 0 ? `<span class="ts-swatch-more">+${extraCount}</span>` : ""}
            </div>
            <p class="ts-product-card__color-label" data-color-label>${escapeHtml(firstColor ? firstColor.name : "")}</p>
          `
            : ""
        }

        <div class="ts-product-card__price-row">
          <span class="ts-price tabular-nums">
            <span class="ts-price-prefix">From</span>${escapeHtml(formatLkr(product.startingPriceLkr, symbol))}
          </span>
          <a href="${escapeHtml(quoteHref)}" class="text-muted" style="font-size:0.75rem;font-weight:700;color:var(--bb-cobalt);">Bulk Quote →</a>
        </div>

        <div class="ts-product-card__actions">
          <button type="button" class="btn btn-subtle btn-sm" data-action="quick-view" data-slug="${escapeHtml(product.slug)}">
            Quick View
          </button>
          <a href="${escapeHtml(productUrl)}" class="btn btn-primary btn-sm">
            View Details
          </a>
          <a href="${escapeHtml(buildWhatsAppUrl(`Hi ${cms?.siteSettings?.brandName || "Thread & Stitch"}, I'm interested in "${product.title}". Please share pricing.`, cms?.siteSettings?.whatsappInternational))}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm ts-card-wa-btn" aria-label="WhatsApp quote for ${escapeHtml(product.title)}" title="WhatsApp Quote">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.6 5.96L0 24l6.28-1.65a11.87 11.87 0 0 0 5.78 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.47-8.42Z"/></svg>
          </a>
        </div>
      </div>
    </article>
  `;
}

/**
 * Attaches delegated listeners for swatch image switching, Quick View, and Quick Add.
 */
export function bindProductCardEvents(container, cms) {
  if (!container || container.dataset.tsCardsBound === "1") return;
  container.dataset.tsCardsBound = "1";

  container.addEventListener("click", (event) => {
    const swatchBtn = event.target.closest("[data-swatch-idx]");
    if (swatchBtn) {
      const card = swatchBtn.closest(".ts-product-card");
      if (!card) return;
      const idx = swatchBtn.getAttribute("data-swatch-idx");
      const nextImg = swatchBtn.getAttribute("data-color-img");
      const colorName = swatchBtn.getAttribute("data-color-name") || "";

      card.setAttribute("data-active-color-idx", idx);
      card.querySelectorAll("[data-swatch-idx]").forEach((btn) => {
        const isMe = btn === swatchBtn;
        btn.classList.toggle("is-active", isMe);
        btn.setAttribute("aria-pressed", isMe ? "true" : "false");
      });

      const imgEl = card.querySelector(".ts-product-card__img");
      if (imgEl && nextImg) {
        imgEl.src = nextImg;
        imgEl.alt = `${card.querySelector(".ts-product-card__title")?.textContent?.trim() || ""} - ${colorName}`;
      }
      const labelEl = card.querySelector("[data-color-label]");
      if (labelEl) labelEl.textContent = colorName;
      return;
    }

    const actionBtn = event.target.closest("[data-action]");
    if (!actionBtn) return;
    const action = actionBtn.getAttribute("data-action");
    const slug = actionBtn.getAttribute("data-slug");
    const product = (cms?.products || []).find((p) => p.slug === slug);
    if (!product) return;

    const card = actionBtn.closest(".ts-product-card");
    const activeIdx = Number(card?.getAttribute("data-active-color-idx") || 0);
    const activeColor = product.colors?.[activeIdx] || product.colors?.[0];

    if (action === "quick-view") {
      openQuickView(product, cms, activeIdx);
    } else if (action === "quick-add") {
      const defaultSize = product.sizes?.includes("M")
        ? "M"
        : product.sizes?.[0] || "Free Size";
      addToCart({
        product,
        color: activeColor?.name || "Standard",
        size: defaultSize,
        quantity: 1,
        imageUrl: activeColor?.imageUrl || product.imageUrl
      });
      openCartDrawer(cms);
    }
  });
}

// ---------------------------------------------------------------------------
// Global Overlays: Cart Drawer, Quick View Modal, Size Guide Modal
// ---------------------------------------------------------------------------

export function closeAllModals() {
  document.querySelectorAll(".ts-backdrop.is-open, .ts-drawer-backdrop.is-open").forEach((el) => {
    el.classList.remove("is-open");
  });
  document.body.style.overflow = "";
}

export function renderCartDrawerContent(cms) {
  const drawerBody = document.getElementById("ts-cart-drawer-body");
  const drawerFooter = document.getElementById("ts-cart-drawer-footer");
  if (!drawerBody || !drawerFooter) return;

  const items = getCartItems();
  const { count, subtotalLkr } = getCartTotals(items);
  const symbol = cms?.siteSettings?.currencySymbol || "Rs.";
  const threshold = Number(cms?.siteSettings?.shipping?.freeThresholdLkr || 7500);
  const remaining = Math.max(0, threshold - subtotalLkr);

  if (items.length === 0) {
    drawerBody.innerHTML = `
      <div style="text-align:center;padding:40px 12px;">
        <p style="font-family:var(--font-display);font-weight:700;font-size:1.05rem;margin:0 0 8px;">Your bag is empty</p>
        <p class="text-muted" style="font-size:0.875rem;margin:0 0 20px;">Add ready-stock blanks or request a bulk custom printing quote.</p>
        <a href="${escapeHtml(resolveRouteHref("/shop"))}" class="btn btn-primary btn-block">Browse Apparel Catalog</a>
      </div>
    `;
    drawerFooter.innerHTML = `
      <a href="${escapeHtml(resolveRouteHref("/get-a-quote"))}" class="btn btn-outline-navy btn-block">Request Bulk Custom Quote</a>
    `;
    return;
  }

  const progressPct = Math.min(100, Math.round((subtotalLkr / Math.max(1, threshold)) * 100));
  drawerBody.innerHTML = `
    <div style="padding:10px 12px;border-radius:var(--radius-sm);background:var(--bb-ice);border:1px solid var(--border-subtle);margin-bottom:14px;font-size:0.8rem;">
      ${
        remaining > 0
          ? `Add <strong>${escapeHtml(formatLkr(remaining, symbol))}</strong> more for free Colombo delivery.`
          : `<strong style="color:var(--status-success);">Unlocked free Colombo delivery!</strong>`
      }
      <div style="height:6px;background:#DCE3EB;border-radius:999px;margin-top:6px;overflow:hidden;">
        <div style="height:100%;width:${progressPct}%;background:var(--bb-cobalt);"></div>
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:12px;">
      ${items
        .map(
          (item) => `
          <div style="display:flex;gap:12px;padding-bottom:12px;border-bottom:1px solid var(--border-subtle);">
            <img src="${escapeHtml(resolveAssetUrl(item.imageUrl))}" alt="${escapeHtml(item.title)}" style="width:68px;height:82px;object-fit:cover;border-radius:var(--radius-sm);background:var(--bb-ice);flex-shrink:0;" />
            <div style="flex:1;min-width:0;">
              <a href="${escapeHtml(resolveRouteHref(`/products/${item.slug}`))}" style="font-family:var(--font-display);font-weight:700;font-size:0.875rem;display:block;margin-bottom:3px;">${escapeHtml(item.title)}</a>
              <div class="text-muted" style="font-size:0.78rem;margin-bottom:6px;">${escapeHtml(item.color)} / ${escapeHtml(item.size)}</div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <div class="ts-qty-stepper" style="height:34px;">
                  <button type="button" data-cart-dec="${escapeHtml(item.key)}" style="width:32px;height:34px;" aria-label="Decrease quantity">−</button>
                  <input type="number" min="1" value="${escapeHtml(item.quantity)}" data-cart-qty="${escapeHtml(item.key)}" style="width:42px;height:34px;font-size:0.85rem;" aria-label="Quantity" />
                  <button type="button" data-cart-inc="${escapeHtml(item.key)}" style="width:32px;height:34px;" aria-label="Increase quantity">+</button>
                </div>
                <div style="text-align:right;">
                  <div class="font-mono" style="font-weight:700;font-size:0.875rem;">${escapeHtml(formatLkr(item.unitPriceLkr * item.quantity, symbol))}</div>
                  <button type="button" data-cart-remove="${escapeHtml(item.key)}" style="border:0;background:none;color:var(--status-error);font-size:0.75rem;padding:2px 0;">Remove</button>
                </div>
              </div>
            </div>
          </div>`
        )
        .join("")}
    </div>
  `;

  const waLines = [
    `Hi ${cms?.siteSettings?.brandName || "Thread & Stitch"}, I would like to order:`,
    ...items.map((i) => `- ${i.title} (${i.color} / ${i.size}) x${i.quantity}`),
    `Subtotal: ${formatLkr(subtotalLkr, symbol)}`
  ].join("\n");
  const waHref = buildWhatsAppUrl(waLines, cms?.siteSettings?.whatsappInternational);

  drawerFooter.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
      <span style="font-weight:700;font-size:0.9rem;">Subtotal (${count} ${count === 1 ? "item" : "items"})</span>
      <span class="font-mono" style="font-weight:800;font-size:1.1rem;color:var(--bb-navy-deep);">${escapeHtml(formatLkr(subtotalLkr, symbol))}</span>
    </div>
    <div style="display:grid;gap:8px;">
      <a href="${escapeHtml(resolveRouteHref("/checkout"))}" class="btn btn-primary btn-block">Proceed to Checkout</a>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <a href="${escapeHtml(resolveRouteHref("/cart"))}" class="btn btn-outline-navy btn-sm">View Full Bag</a>
        <a href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">WhatsApp Order</a>
      </div>
    </div>
  `;
}

export function openCartDrawer(cms) {
  closeAllModals();
  renderCartDrawerContent(cms);
  const el = document.getElementById("ts-cart-drawer-backdrop");
  if (el) {
    el.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }
}

export function openQuickView(product, cms, initialColorIdx = 0) {
  if (!product) return;
  closeAllModals();
  const backdrop = document.getElementById("ts-quickview-backdrop");
  const body = document.getElementById("ts-quickview-body");
  if (!backdrop || !body) return;

  const symbol = cms?.siteSettings?.currencySymbol || "Rs.";
  const colors = Array.isArray(product.colors) ? product.colors : [];
  const sizes = Array.isArray(product.sizes) && product.sizes.length ? product.sizes : ["M"];
  let selectedColorIdx = Math.min(initialColorIdx, Math.max(0, colors.length - 1));
  let selectedSize = sizes.includes("M") ? "M" : sizes[0];
  let qty = 1;

  const render = () => {
    const activeColor = colors[selectedColorIdx] || null;
    const activeImg = resolveAssetUrl(activeColor?.imageUrl || product.imageUrl || "");
    body.innerHTML = `
      <div class="ts-split-2" style="gap:20px;">
        <div>
          <div style="aspect-ratio:4/5;border-radius:var(--radius-md);overflow:hidden;background:var(--bb-ice);border:1px solid var(--border-subtle);">
            <img id="qv-main-img" src="${escapeHtml(activeImg)}" alt="${escapeHtml(product.title)}" style="width:100%;height:100%;object-fit:cover;" />
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            ${product.badge ? `<span class="admin-badge admin-badge--new">${escapeHtml(product.badge)}</span>` : ""}
            ${product.gsm ? `<span class="font-mono text-muted" style="font-size:0.78rem;">${escapeHtml(product.gsm)}</span>` : ""}
            ${Number(product.moq) > 0 ? `<span class="font-mono text-muted" style="font-size:0.78rem;">MOQ ${escapeHtml(product.moq)} pcs</span>` : ""}
            ${Number(product.maxOrderQty) > 0 ? `<span class="font-mono text-muted" style="font-size:0.78rem;">Max ${escapeHtml(product.maxOrderQty)} pcs</span>` : ""}
          </div>
          <h3 class="heading-h3">${escapeHtml(product.title)}</h3>
          <div class="font-mono" style="font-size:1.35rem;font-weight:800;color:var(--bb-cobalt);">${escapeHtml(formatLkr(product.startingPriceLkr, symbol))}</div>
          <p class="text-secondary" style="margin:0;font-size:0.875rem;">${escapeHtml(product.shortDescription || product.description || "")}</p>

          ${
            colors.length > 0
              ? `
              <div>
                <div style="font-size:0.8rem;font-weight:700;margin-bottom:6px;">Colour: <span style="color:var(--bb-cobalt);">${escapeHtml(activeColor?.name || "")}</span></div>
                <div class="ts-swatches">
                  ${colors
                    .map(
                      (c, idx) => `
                      <button type="button" class="ts-swatch-btn ${idx === selectedColorIdx ? "is-active" : ""}" data-qv-color="${idx}" title="${escapeHtml(c.name)}" aria-label="${escapeHtml(c.name)}">
                        <span class="ts-swatch-fill" style="background-color:${escapeHtml(c.hex || "#06142B")};"></span>
                      </button>`
                    )
                    .join("")}
                </div>
              </div>`
              : ""
          }

          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <span style="font-size:0.8rem;font-weight:700;">Size: <span style="color:var(--bb-cobalt);">${escapeHtml(selectedSize)}</span></span>
              <button type="button" id="qv-size-guide-btn" style="border:0;background:none;color:var(--bb-cobalt);font-size:0.78rem;font-weight:700;text-decoration:underline;">Size Guide</button>
            </div>
            <div class="ts-size-grid">
              ${sizes
                .map(
                  (sz) => `
                  <button type="button" class="ts-size-btn ${sz === selectedSize ? "is-active" : ""}" data-qv-size="${escapeHtml(sz)}">${escapeHtml(sz)}</button>`
                )
                .join("")}
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">
            <a href="${escapeHtml(resolveRouteHref(`/products/${product.slug}`))}" class="btn btn-outline-navy btn-sm">Full Details</a>
            <a href="${escapeHtml(resolveRouteHref(`/get-a-quote?product=${encodeURIComponent(product.slug)}`))}" class="btn btn-primary btn-sm">Request Bulk Quote</a>
          </div>
        </div>
      </div>
    `;

    body.querySelectorAll("[data-qv-color]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedColorIdx = Number(btn.getAttribute("data-qv-color"));
        render();
      });
    });
    body.querySelectorAll("[data-qv-size]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedSize = btn.getAttribute("data-qv-size");
        render();
      });
    });
    const maxQ = Number(product.maxOrderQty) > 0 ? Number(product.maxOrderQty) : Infinity;
    body.querySelector("#qv-dec")?.addEventListener("click", () => {
      qty = Math.max(1, qty - 1);
      render();
    });
    body.querySelector("#qv-inc")?.addEventListener("click", () => {
      qty = Math.min(maxQ, qty + 1);
      render();
    });
    body.querySelector("#qv-qty")?.addEventListener("change", (e) => {
      qty = Math.min(maxQ, Math.max(1, Number(e.target.value) || 1));
      render();
    });
    body.querySelector("#qv-size-guide-btn")?.addEventListener("click", () => {
      openSizeGuideModal(cms);
    });
    body.querySelector("#qv-add")?.addEventListener("click", () => {
      addToCart({
        product,
        color: activeColor?.name || "Standard",
        size: selectedSize,
        quantity: qty,
        imageUrl: activeColor?.imageUrl || product.imageUrl
      });
      openCartDrawer(cms);
    });
  };

  render();
  backdrop.classList.add("is-open");
  document.body.style.overflow = "hidden";
}

export function openSizeGuideModal(cms) {
  closeAllModals();
  const backdrop = document.getElementById("ts-sizeguide-backdrop");
  const body = document.getElementById("ts-sizeguide-body");
  if (!backdrop || !body) return;

  const sg = cms?.pages?.sizeGuide || {};
  const tables = Array.isArray(sg.tables) ? sg.tables : [];
  let unit = "cm";

  const render = () => {
    body.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px;">
        <p class="text-secondary" style="margin:0;font-size:0.875rem;max-width:520px;">${escapeHtml(sg.flatLayTip || "")}</p>
        <div class="ts-pills-row" style="margin:0;">
          <button type="button" class="ts-pill-btn ${unit === "cm" ? "is-active" : ""}" data-sg-unit="cm">Centimeters (cm)</button>
          <button type="button" class="ts-pill-btn ${unit === "in" ? "is-active" : ""}" data-sg-unit="in">Inches (in)</button>
        </div>
      </div>
      ${tables
        .map((t) => {
          const rows = Array.isArray(t[unit]) ? t[unit] : [];
          return `
            <div style="margin-bottom:20px;">
              <h4 style="margin:0 0 4px;font-family:var(--font-display);font-size:0.95rem;">${escapeHtml(t.title)}</h4>
              <p class="text-muted" style="margin:0 0 10px;font-size:0.8rem;">${escapeHtml(t.note || "")}</p>
              <div class="ts-table-wrap">
                <table class="ts-table">
                  <thead>
                    <tr>${(t.columns || ["Size", "Chest", "Length", "Shoulder"]).map((c) => `<th>${escapeHtml(c)} (${c === "Size" ? "" : unit})</th>`.replace(" ()", "")).join("")}</tr>
                  </thead>
                  <tbody>
                    ${rows
                      .map(
                        (r) => `
                        <tr>
                          <td class="font-mono" style="font-weight:700;">${escapeHtml(r.size)}</td>
                          <td class="font-mono">${escapeHtml(r.chest)}</td>
                          <td class="font-mono">${escapeHtml(r.length)}</td>
                          <td class="font-mono">${escapeHtml(r.shoulder)}</td>
                        </tr>`
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>
            </div>
          `;
        })
        .join("")}
      <p class="text-muted" style="font-size:0.8rem;margin:0;">${escapeHtml(sg.garmentVsBodyNote || "")}</p>
    `;

    body.querySelectorAll("[data-sg-unit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        unit = btn.getAttribute("data-sg-unit");
        render();
      });
    });
  };

  render();
  backdrop.classList.add("is-open");
  document.body.style.overflow = "hidden";
}
