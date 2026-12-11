/**
 * Thread & Stitch — Shopping Bag Page Controller (LocalStorage Cart)
 */

import { buildWhatsAppUrl, formatLkr } from "../format.js";
import { resolveAssetUrl, resolveRouteHref } from "../path-utils.js";
import { initStorefrontShell } from "../shell.js?v=20261211u";
import {
  clearCart,
  escapeHtml,
  getCartItems,
  getCartTotals,
  removeCartItem,
  subscribeCart,
  updateCartItemQty
} from "../store.js";

async function initCartPage() {
  const { cms } = await initStorefrontShell({ activePage: "cart" });
  const main = document.getElementById("main-content");
  if (!main) return;

  const s = cms.siteSettings || {};
  const symbol = s.currencySymbol || "Rs.";
  const threshold = Number(s.shipping?.freeThresholdLkr || 7500);

  document.title = `Shopping Bag | ${s.brandName || "Thread & Stitch"}`;

  function render() {
    const items = getCartItems();
    const { count, subtotalLkr } = getCartTotals(items);
    const remaining = Math.max(0, threshold - subtotalLkr);

    if (items.length === 0) {
      main.innerHTML = `
        <section class="section-pad section-ice">
          <div class="container-page" style="max-width:680px;text-align:center;">
            <div class="ts-card" style="padding:48px 24px;">
              <h1 class="heading-h1" style="margin-bottom:10px;">Your Shopping Bag is Empty</h1>
              <p class="text-secondary" style="margin:0 0 24px;">Explore our T-shirts, polo shirts, hoodies, caps, and uniforms — or request a custom bulk printing quotation.</p>
              <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
                <a href="${escapeHtml(resolveRouteHref("/shop"))}" class="btn btn-primary btn-lg">Browse Catalog</a>
                <a href="${escapeHtml(resolveRouteHref("/get-a-quote"))}" class="btn btn-outline-navy btn-lg">Get Bulk Quote</a>
              </div>
            </div>
          </div>
        </section>
      `;
      return;
    }

    const waSummary = [
      `Hi ${s.brandName || "Thread & Stitch"}, I would like to place this order:`,
      ...items.map((i) => `- ${i.title} (${i.color} / ${i.size}) x${i.quantity} = ${formatLkr(i.unitPriceLkr * i.quantity, symbol)}`),
      `Subtotal: ${formatLkr(subtotalLkr, symbol)}`
    ].join("\n");
    const waHref = buildWhatsAppUrl(waSummary, s.whatsappInternational);

    main.innerHTML = `
      <section class="ts-page-hero dark-surface" style="padding-block:32px;">
        <div class="container-page">
          <h1 class="heading-h1">Your Shopping Bag (${count})</h1>
        </div>
      </section>

      <section class="section-pad section-ice">
        <div class="container-page">
          <div class="ts-split-2 ts-split-2--reverse">
            <div class="ts-card">
              <div class="ts-alert ts-alert--info" style="margin-bottom:18px;">
                ${
                  remaining > 0
                    ? `Add <strong>${escapeHtml(formatLkr(remaining, symbol))}</strong> more to qualify for <strong>Free Colombo Delivery</strong>.`
                    : `<strong style="color:var(--status-success);">You qualify for Free Colombo Delivery!</strong>`
                }
              </div>

              <div style="display:flex;flex-direction:column;gap:16px;">
                ${items
                  .map(
                    (item) => `
                    <div style="display:flex;gap:14px;padding-bottom:16px;border-bottom:1px solid var(--border-subtle);flex-wrap:wrap;">
                      <img src="${escapeHtml(resolveAssetUrl(item.imageUrl))}" alt="${escapeHtml(item.title)}" style="width:86px;height:104px;object-fit:cover;border-radius:var(--radius-sm);background:var(--bb-ice);" />
                      <div style="flex:1;min-width:180px;">
                        <a href="${escapeHtml(resolveRouteHref(`/products/${item.slug}`))}" style="font-family:var(--font-display);font-weight:700;font-size:1rem;">${escapeHtml(item.title)}</a>
                        <div class="text-muted" style="font-size:0.85rem;margin:4px 0;">Colour: ${escapeHtml(item.color)} · Size: ${escapeHtml(item.size)}</div>
                        <div class="font-mono" style="font-size:0.85rem;color:var(--bb-cobalt);font-weight:700;">${escapeHtml(formatLkr(item.unitPriceLkr, symbol))} / pc</div>
                      </div>
                      <div style="display:flex;flex-direction:column;align-items:flex-end;justify-content:space-between;gap:8px;">
                        <div class="ts-qty-stepper">
                          <button type="button" data-page-dec="${escapeHtml(item.key)}" aria-label="Decrease">−</button>
                          <input type="number" min="1" value="${escapeHtml(item.quantity)}" data-page-qty="${escapeHtml(item.key)}" aria-label="Quantity" />
                          <button type="button" data-page-inc="${escapeHtml(item.key)}" aria-label="Increase">+</button>
                        </div>
                        <div class="font-mono" style="font-weight:800;font-size:1rem;">${escapeHtml(formatLkr(item.unitPriceLkr * item.quantity, symbol))}</div>
                        <button type="button" data-page-rem="${escapeHtml(item.key)}" style="border:0;background:none;color:var(--status-error);font-size:0.8rem;">Remove</button>
                      </div>
                    </div>`
                  )
                  .join("")}
              </div>

              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px;flex-wrap:wrap;gap:10px;">
                <a href="${escapeHtml(resolveRouteHref("/shop"))}" class="btn btn-subtle btn-sm">← Continue Shopping</a>
                <button type="button" id="cart-clear-all" class="btn btn-subtle btn-sm" style="color:var(--status-error);">Clear Bag</button>
              </div>
            </div>

            <div class="ts-card" style="position:sticky;top:92px;">
              <h2 class="heading-h3" style="margin-bottom:14px;">Order Summary</h2>
              <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border-subtle);">
                <span class="text-secondary">Items (${count})</span>
                <span class="font-mono" style="font-weight:700;">${escapeHtml(formatLkr(subtotalLkr, symbol))}</span>
              </div>
              <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border-subtle);font-size:0.875rem;">
                <span class="text-secondary">Colombo Delivery</span>
                <span class="font-mono">${remaining === 0 ? "FREE" : escapeHtml(formatLkr(s.shipping?.colomboFeeLkr || 350, symbol))}</span>
              </div>
              <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:0.875rem;">
                <span class="text-secondary">Outstation Delivery</span>
                <span class="font-mono">${escapeHtml(formatLkr(s.shipping?.outstationFeeLkr || 550, symbol))}</span>
              </div>

              <div style="display:grid;gap:10px;margin-top:20px;">
                <a href="${escapeHtml(resolveRouteHref("/checkout"))}" class="btn btn-primary btn-lg btn-block">Proceed to Checkout</a>
                <a href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-block">Order via WhatsApp</a>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;

    main.querySelectorAll("[data-page-dec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-page-dec");
        const found = getCartItems().find((i) => i.key === key);
        if (found) updateCartItemQty(key, found.quantity - 1);
      });
    });
    main.querySelectorAll("[data-page-inc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-page-inc");
        const found = getCartItems().find((i) => i.key === key);
        if (found) updateCartItemQty(key, found.quantity + 1);
      });
    });
    main.querySelectorAll("[data-page-qty]").forEach((input) => {
      input.addEventListener("change", () => {
        updateCartItemQty(input.getAttribute("data-page-qty"), input.value);
      });
    });
    main.querySelectorAll("[data-page-rem]").forEach((btn) => {
      btn.addEventListener("click", () => {
        removeCartItem(btn.getAttribute("data-page-rem"));
      });
    });
    document.getElementById("cart-clear-all")?.addEventListener("click", () => {
      clearCart();
    });
  }

  subscribeCart(render);
  render();
}

initCartPage().catch((err) => console.error("[CartPage]", err));
