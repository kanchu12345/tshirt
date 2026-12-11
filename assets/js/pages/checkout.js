/**
 * Thread & Stitch — Checkout Page Controller
 * Computes Colombo/Outstation/Pickup shipping from siteSettings.shipping,
 * validates Sri Lanka mobile, submits order to Firestore/PHP, and builds WhatsApp summary.
 */

import { submitInquiry } from "../cms-client.js";
import { formatLkr, isValidSriLankaMobile } from "../format.js";
import { resolveRouteHref } from "../path-utils.js";
import { initStorefrontShell } from "../shell.js?v=20261211u";
import { clearCart, escapeHtml, getCartItems, getCartTotals, showToast } from "../store.js";

const SRI_LANKA_DISTRICTS = [
  "Colombo",
  "Gampaha",
  "Kalutara",
  "Kandy",
  "Galle",
  "Matara",
  "Kurunegala",
  "Anuradhapura",
  "Badulla",
  "Batticaloa",
  "Hambantota",
  "Jaffna",
  "Kegalle",
  "Matale",
  "Nuwara Eliya",
  "Polonnaruwa",
  "Puttalam",
  "Ratnapura",
  "Trincomalee",
  "Other District"
];

async function initCheckoutPage() {
  const { cms } = await initStorefrontShell({ activePage: "checkout" });
  const main = document.getElementById("main-content");
  if (!main) return;

  const s = cms.siteSettings || {};
  const symbol = s.currencySymbol || "Rs.";
  const shipping = s.shipping || {};
  const freeThreshold = Number(shipping.freeThresholdLkr || 7500);
  const colomboFee = Number(shipping.colomboFeeLkr || 350);
  const outstationFee = Number(shipping.outstationFeeLkr || 550);

  document.title = `Checkout | ${s.brandName || "Thread & Stitch"}`;

  let placedOrder = null;
  let district = "Colombo";
  let paymentMethod = "cod";

  function calcDeliveryFee(subtotalLkr) {
    if (paymentMethod === "pickup") return 0;
    if (district === "Colombo") {
      return subtotalLkr >= freeThreshold ? 0 : colomboFee;
    }
    return outstationFee;
  }

  function render() {
    if (placedOrder) {
      main.innerHTML = `
        <section class="section-pad section-ice">
          <div class="container-page" style="max-width:720px;">
            <div class="ts-card" style="text-align:center;padding:42px 24px;">
              <span class="admin-badge admin-badge--done" style="font-size:0.8rem;padding:6px 14px;">Order Confirmed</span>
              <h1 class="heading-h1" style="margin-top:12px;">Thank You, ${escapeHtml(placedOrder.name)}!</h1>
              <p class="text-secondary" style="margin:10px 0 18px;">
                Order Reference: <strong class="font-mono" style="color:var(--bb-cobalt);">${escapeHtml(placedOrder.referenceNumber)}</strong><br/>
                Grand Total: <strong class="font-mono">${escapeHtml(formatLkr(placedOrder.grandTotalLkr, symbol))}</strong>
              </p>
              <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;">
                <a href="${escapeHtml(placedOrder.whatsappSummaryUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-lg">Confirm Order on WhatsApp</a>
                <a href="${escapeHtml(resolveRouteHref("/shop"))}" class="btn btn-outline-navy btn-lg">Continue Shopping</a>
              </div>
            </div>
          </div>
        </section>
      `;
      return;
    }

    const items = getCartItems();
    if (items.length === 0) {
      main.innerHTML = `
        <section class="section-pad section-ice">
          <div class="container-page" style="max-width:640px;text-align:center;">
            <div class="ts-card" style="padding:44px 24px;">
              <h1 class="heading-h1">Your Bag is Empty</h1>
              <p class="text-secondary" style="margin:10px 0 20px;">Add items to your bag before checking out.</p>
              <a href="${escapeHtml(resolveRouteHref("/shop"))}" class="btn btn-primary">Browse Catalog</a>
            </div>
          </div>
        </section>
      `;
      return;
    }

    const { count, subtotalLkr } = getCartTotals(items);
    const deliveryFeeLkr = calcDeliveryFee(subtotalLkr);
    const grandTotalLkr = subtotalLkr + deliveryFeeLkr;

    main.innerHTML = `
      <section class="ts-page-hero dark-surface" style="padding-block:32px;">
        <div class="container-page">
          <h1 class="heading-h1">Checkout</h1>
          <p style="margin:6px 0 0;color:var(--text-on-dark-body);">Islandwide delivery from ${escapeHtml(s.address || "Galwila Road, Homagama")}.</p>
        </div>
      </section>

      <section class="section-pad section-ice">
        <div class="container-page">
          <div class="ts-split-2 ts-split-2--reverse">
            <div class="ts-card">
              <h2 class="heading-h2" style="margin-bottom:16px;">Delivery &amp; Payment Details</h2>
              <div id="checkout-feedback" aria-live="polite" style="margin-bottom:14px;"></div>

              <form id="ts-checkout-form" class="ts-form-grid" novalidate>
                <div class="ts-form-grid ts-form-grid--2">
                  <div class="ts-field">
                    <label class="ts-label" for="co-name">Full Name *</label>
                    <input class="ts-input" id="co-name" name="name" required placeholder="Recipient name" />
                  </div>
                  <div class="ts-field">
                    <label class="ts-label" for="co-phone">Sri Lankan Mobile *</label>
                    <input class="ts-input font-mono" id="co-phone" name="phone" required placeholder="074 113 4881" />
                  </div>
                </div>

                <div class="ts-form-grid ts-form-grid--2">
                  <div class="ts-field">
                    <label class="ts-label" for="co-email">Email (Optional)</label>
                    <input class="ts-input" id="co-email" name="email" type="email" />
                  </div>
                  <div class="ts-field">
                    <label class="ts-label" for="co-district">District *</label>
                    <select class="ts-select" id="co-district" name="district">
                      ${SRI_LANKA_DISTRICTS.map(
                        (d) => `<option value="${escapeHtml(d)}" ${d === district ? "selected" : ""}>${escapeHtml(d)}</option>`
                      ).join("")}
                    </select>
                  </div>
                </div>

                <div class="ts-form-grid ts-form-grid--2">
                  <div class="ts-field">
                    <label class="ts-label" for="co-city">City / Town *</label>
                    <input class="ts-input" id="co-city" name="city" required placeholder="e.g. Homagama, Maharagama, Nugegoda" />
                  </div>
                  <div class="ts-field">
                    <label class="ts-label" for="co-payment">Payment &amp; Fulfillment *</label>
                    <select class="ts-select" id="co-payment" name="paymentMethod">
                      <option value="cod" ${paymentMethod === "cod" ? "selected" : ""}>Cash on Delivery (COD)</option>
                      <option value="bank_transfer" ${paymentMethod === "bank_transfer" ? "selected" : ""}>Bank Transfer</option>
                      <option value="pickup" ${paymentMethod === "pickup" ? "selected" : ""}>Workshop Pickup (Galwila Road, Homagama — Free)</option>
                    </select>
                  </div>
                </div>

                <div class="ts-field">
                  <label class="ts-label" for="co-address">Street Address *</label>
                  <textarea class="ts-textarea" id="co-address" name="address" style="min-height:80px;" required placeholder="House / Building number, road, landmark..."></textarea>
                </div>

                <div class="ts-field">
                  <label class="ts-label" for="co-notes">Order Notes (Optional)</label>
                  <input class="ts-input" id="co-notes" name="message" placeholder="Preferred delivery time or custom branding notes" />
                </div>

                <button type="submit" id="co-submit-btn" class="btn btn-primary btn-lg btn-block">
                  Place Order · ${escapeHtml(formatLkr(grandTotalLkr, symbol))}
                </button>
              </form>
            </div>

            <div class="ts-card" style="position:sticky;top:92px;">
              <h2 class="heading-h3" style="margin-bottom:14px;">Order Summary (${count})</h2>
              <div style="display:flex;flex-direction:column;gap:10px;padding-bottom:12px;border-bottom:1px solid var(--border-subtle);">
                ${items
                  .map(
                    (i) => `
                    <div style="display:flex;justify-content:space-between;gap:10px;font-size:0.875rem;">
                      <span>${escapeHtml(i.title)} <span class="text-muted">(${escapeHtml(i.color)}/${escapeHtml(i.size)} × ${escapeHtml(i.quantity)})</span></span>
                      <span class="font-mono" style="font-weight:700;white-space:nowrap;">${escapeHtml(formatLkr(i.unitPriceLkr * i.quantity, symbol))}</span>
                    </div>`
                  )
                  .join("")}
              </div>

              <div style="display:flex;justify-content:space-between;padding:10px 0 4px;font-size:0.9rem;">
                <span>Subtotal</span>
                <span class="font-mono" style="font-weight:700;">${escapeHtml(formatLkr(subtotalLkr, symbol))}</span>
              </div>
              <div style="display:flex;justify-content:space-between;padding:4px 0 12px;border-bottom:1px solid var(--border-subtle);font-size:0.9rem;">
                <span>Delivery (${escapeHtml(paymentMethod === "pickup" ? "Homagama Pickup" : district)})</span>
                <span class="font-mono" style="font-weight:700;">${deliveryFeeLkr === 0 ? "FREE" : escapeHtml(formatLkr(deliveryFeeLkr, symbol))}</span>
              </div>
              <div style="display:flex;justify-content:space-between;padding-top:12px;font-size:1.1rem;font-weight:800;">
                <span>Grand Total</span>
                <span class="font-mono" style="color:var(--bb-cobalt);">${escapeHtml(formatLkr(grandTotalLkr, symbol))}</span>
              </div>
              <p class="text-muted" style="font-size:0.78rem;margin:12px 0 0;">
                ${escapeHtml(paymentMethod === "pickup" ? s.pickupNote || "" : `Colombo: ${shipping.colomboTimeline || "1-2 working days"} · Outstation: ${shipping.outstationTimeline || "2-4 working days"}`)}
              </p>
            </div>
          </div>
        </div>
      </section>
    `;

    document.getElementById("co-district")?.addEventListener("change", (e) => {
      district = e.target.value;
      render();
    });
    document.getElementById("co-payment")?.addEventListener("change", (e) => {
      paymentMethod = e.target.value;
      render();
    });

    const form = document.getElementById("ts-checkout-form");
    const feedback = document.getElementById("checkout-feedback");

    form?.addEventListener("submit", async (e) => {
      e.preventDefault();
      feedback.innerHTML = "";
      const fd = new FormData(form);
      const name = String(fd.get("name") || "").trim();
      const phone = String(fd.get("phone") || "").trim();
      const city = String(fd.get("city") || "").trim();
      const address = String(fd.get("address") || "").trim();

      if (name.length < 2) {
        feedback.innerHTML = `<div class="ts-alert ts-alert--error">Please enter your full name.</div>`;
        return;
      }
      if (!isValidSriLankaMobile(phone)) {
        feedback.innerHTML = `<div class="ts-alert ts-alert--error">Please enter a valid Sri Lankan mobile number (e.g., 074 113 4881).</div>`;
        return;
      }
      if (!city || (paymentMethod !== "pickup" && address.length < 5)) {
        feedback.innerHTML = `<div class="ts-alert ts-alert--error">Please enter your city and delivery address.</div>`;
        return;
      }

      const btn = document.getElementById("co-submit-btn");
      if (btn) {
        btn.disabled = true;
        btn.textContent = "Placing Order...";
      }

      try {
        const record = await submitInquiry({
          type: "order",
          name,
          phone,
          email: fd.get("email"),
          district,
          city,
          address: address || "Workshop Pickup - Galwila Road, Homagama",
          paymentMethod,
          items,
          subtotalLkr,
          deliveryFeeLkr,
          grandTotalLkr,
          message: fd.get("message")
        });
        clearCart();
        placedOrder = record;
        showToast(`Order ${record.referenceNumber} placed!`, "success");
        render();
      } catch (err) {
        feedback.innerHTML = `<div class="ts-alert ts-alert--error">${escapeHtml(err?.message || "Could not submit order.")}</div>`;
        if (btn) {
          btn.disabled = false;
          btn.textContent = `Place Order · ${formatLkr(grandTotalLkr, symbol)}`;
        }
      }
    });
  }

  render();
}

initCheckoutPage().catch((err) => console.error("[CheckoutPage]", err));
