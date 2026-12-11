/**
 * Thread & Stitch — Custom Orders & Live Bulk LKR Quote Estimator Controller
 */

import { submitInquiry } from "../cms-client.js";
import {
  buildWhatsAppUrl,
  estimateQuotePricing,
  formatLkr,
  isValidSriLankaMobile
} from "../format.js";
import { getQueryParam, resolveAssetUrl, resolveRouteHref } from "../path-utils.js";
import { initStorefrontShell } from "../shell.js?v=20261211u";
import { escapeHtml, showToast } from "../store.js";

const PLACEMENT_OPTIONS = [
  "Left Chest",
  "Full Front",
  "Full Back",
  "Right Sleeve",
  "Left Sleeve",
  "Neck Label"
];

export async function mountQuoteExperience({ pageKey = "customOrders", showPrintMethods = true } = {}) {
  const preselectProductSlug = getQueryParam("product") || "";
  const preselectCategory = getQueryParam("category") || "";
  const { cms } = await initStorefrontShell({ activePage: pageKey === "getAQuote" ? "get-a-quote" : "custom-orders" });
  const main = document.getElementById("main-content");
  if (!main) return;

  const s = cms.siteSettings || {};
  const symbol = s.currencySymbol || "Rs.";
  const customPage = cms.pages?.customOrders || {};
  const quotePage = pageKey === "getAQuote" ? cms.pages?.getAQuote || customPage : customPage;
  const categories = (cms.categories || []).filter((c) => c.isVisible !== false);
  const products = (cms.products || []).filter((p) => p.isVisible !== false);
  const preProduct = products.find((p) => p.slug === preselectProductSlug);

  document.title = `${quotePage.heading || "Custom Apparel Quote"} | ${s.brandName || "Thread & Stitch"}`;

  const printMethods = Array.isArray(customPage.printMethodsSummary)
    ? customPage.printMethodsSummary
    : [];

  const defaultCategory = preProduct?.categorySlug || preselectCategory || categories[0]?.slug || "t-shirts";
  const defaultStyle = preProduct?.title || "180 GSM Single Jersey Crew Neck";
  const defaultPrint = printMethods[0]?.name || "Screen Printing";

  const waDirectHref =
    s.whatsappUrl ||
    buildWhatsAppUrl(`Hi ${s.brandName || "Thread & Stitch"}, I would like a bulk custom printing quote.`, s.whatsappInternational);

  main.innerHTML = `
    <section class="ts-page-hero dark-surface">
      ${
        customPage.bannerImageUrl
          ? `<img class="ts-page-hero__bg" data-cms-path="pages.customOrders.bannerImageUrl" data-cms-type="image" data-cms-label="Custom Orders & Quote Banner" src="${escapeHtml(resolveAssetUrl(customPage.bannerImageUrl))}" alt="${escapeHtml(customPage.bannerImageAlt || customPage.heading || "")}" />`
          : ""
      }
      <div class="container-page ts-page-hero__inner">
        <nav class="ts-breadcrumbs" aria-label="Breadcrumb">
          <a href="${escapeHtml(resolveRouteHref("/"))}">Home</a>
          <span aria-hidden="true">/</span>
          <span>${escapeHtml(customPage.eyebrow || "Custom Orders")}</span>
        </nav>
        ${customPage.eyebrow ? `<span class="bb-eyebrow-dark" data-cms-path="pages.customOrders.eyebrow" data-cms-label="Top Small Label">${escapeHtml(customPage.eyebrow)}</span>` : ""}
        <h1 class="heading-h1" data-cms-path="pages.customOrders.heading" data-cms-label="Custom Orders & Quote Main Heading">${escapeHtml(customPage.heading || quotePage.heading || "")}</h1>
        ${customPage.subtitle || quotePage.subtitle ? `<p data-cms-path="pages.customOrders.subtitle" data-cms-label="Custom Orders & Quote Subtitle">${escapeHtml(customPage.subtitle || quotePage.subtitle || "")}</p>` : ""}
      </div>
    </section>

    ${
      showPrintMethods && printMethods.length > 0
        ? `
        <section class="section-pad section-white" style="border-bottom:1px solid var(--border-subtle);">
          <div class="container-page">
            <div class="section-header">
              <span class="bb-eyebrow-light">In-House Branding Methods</span>
              <h2 class="heading-h2" style="margin-top:6px;">Printing &amp; Embroidery Capabilities</h2>
              ${customPage.introCopy ? `<p data-cms-path="pages.customOrders.introCopy" data-cms-label="Printing Capabilities Intro">${escapeHtml(customPage.introCopy)}</p>` : ""}
            </div>
            <div class="ts-cat-grid">
              ${printMethods
                .map(
                  (pm, idx) => `
                  <div class="ts-card" style="display:flex;flex-direction:column;gap:8px;border-top:3px solid var(--bb-cobalt);">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                      <h3 class="heading-h3" style="font-size:1.05rem;" data-cms-path="pages.customOrders.printMethodsSummary.${idx}.name" data-cms-label="Print Method ${idx + 1} Name">${escapeHtml(pm.name)}</h3>
                      <span class="admin-badge admin-badge--new font-mono" data-cms-path="pages.customOrders.printMethodsSummary.${idx}.moq" data-cms-label="Print Method ${idx + 1} MOQ">MOQ ${escapeHtml(pm.moq)}</span>
                    </div>
                    <p class="text-secondary" style="margin:0;font-size:0.875rem;" data-cms-path="pages.customOrders.printMethodsSummary.${idx}.bestFor" data-cms-label="Print Method ${idx + 1} Best For">${escapeHtml(pm.bestFor)}</p>
                    <p class="text-muted" style="margin:auto 0 0;font-size:0.8rem;padding-top:8px;border-top:1px solid var(--border-subtle);" data-cms-path="pages.customOrders.printMethodsSummary.${idx}.note" data-cms-label="Print Method ${idx + 1} Note">${escapeHtml(pm.note)}</p>
                  </div>`
                )
                .join("")}
            </div>
            ${
              customPage.bulkTiersNote
                ? `<div class="ts-alert ts-alert--info" style="margin-top:20px;"><strong>Bulk Discount Tiers:</strong> <span data-cms-path="pages.customOrders.bulkTiersNote" data-cms-label="Bulk Discount Note">${escapeHtml(customPage.bulkTiersNote)}</span></div>`
                : ""
            }
          </div>
        </section>`
        : ""
    }

    <section class="section-pad section-ice">
      <div class="container-page">
        <div class="ts-split-2">
          <!-- Left Sticky Live Estimator & Direct Homagama Contact -->
          <div style="display:flex;flex-direction:column;gap:20px;position:sticky;top:92px;">
            <div class="ts-card ts-card--navy dark-surface">
              <span class="bb-eyebrow-dark">Live LKR Bulk Estimator</span>
              <h2 class="heading-h3" style="color:#fff;margin-top:10px;">Indicative Production Estimate</h2>
              <div id="quote-estimator-output" style="margin-top:16px;"></div>
              <p style="margin:14px 0 0;font-size:0.78rem;color:var(--bb-silver);">
                Final confirmed pricing depends on exact logo dimensions, stitch count, and fabric color availability.
              </p>
            </div>

            <div class="ts-card">
              <h3 class="heading-h3">${escapeHtml(quotePage.sidebarHeading || "Direct Production Desk")}</h3>
              <p class="text-secondary" style="margin:8px 0 14px;font-size:0.875rem;">
                <span data-cms-path="siteSettings.address" data-cms-label="Workshop Address (Auto-updates All Pages)">${escapeHtml(s.address || "")}</span> · <span data-cms-path="siteSettings.openingHours" data-cms-label="Opening Hours (Auto-updates All Pages)">${escapeHtml(s.openingHours || "")}</span>
              </p>
              <div style="display:flex;flex-direction:column;gap:8px;">
                <a href="${escapeHtml(waDirectHref)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-block">WhatsApp ${escapeHtml(s.whatsapp || "")}</a>
                <a href="tel:${escapeHtml(String(s.phone || "").replace(/[^\d+]/g, ""))}" class="btn btn-outline-navy btn-block">Call ${escapeHtml(s.phone || "")}</a>
              </div>
            </div>
          </div>

          <!-- Right Quotation Form -->
          <div class="ts-card" id="quote-form-card">
            <h2 class="heading-h2" data-cms-path="pages.customOrders.formHeading" data-cms-label="Quote Form Heading">${escapeHtml(customPage.formHeading || quotePage.formHeading || "Request a Free Quotation")}</h2>
            <p class="text-secondary" style="margin:6px 0 20px;" data-cms-path="pages.customOrders.formSubheading" data-cms-label="Quote Form Subheading">${escapeHtml(customPage.formSubheading || quotePage.formSubheading || "")}</p>

            <div id="quote-form-feedback" aria-live="polite" style="margin-bottom:16px;"></div>

            <form id="ts-quote-form" class="ts-form-grid" novalidate>
              <div class="ts-form-grid ts-form-grid--2">
                <div class="ts-field">
                  <label class="ts-label" for="q-name">Full Name *</label>
                  <input class="ts-input" id="q-name" name="name" required placeholder="e.g. Kasun Perera" />
                </div>
                <div class="ts-field">
                  <label class="ts-label" for="q-phone">Sri Lankan Mobile (WhatsApp) *</label>
                  <input class="ts-input font-mono" id="q-phone" name="phone" required placeholder="074 113 4881" />
                </div>
              </div>

              <div class="ts-form-grid ts-form-grid--2">
                <div class="ts-field">
                  <label class="ts-label" for="q-email">Email Address</label>
                  <input class="ts-input" id="q-email" name="email" type="email" placeholder="you@company.lk" />
                </div>
                <div class="ts-field">
                  <label class="ts-label" for="q-company">Company / School / Brand</label>
                  <input class="ts-input" id="q-company" name="company" placeholder="Optional" />
                </div>
              </div>

              <div class="ts-form-grid ts-form-grid--2">
                <div class="ts-field">
                  <label class="ts-label" for="q-category">Garment Category *</label>
                  <select class="ts-select" id="q-category" name="category">
                    ${categories
                      .map(
                        (c) =>
                          `<option value="${escapeHtml(c.slug)}" ${c.slug === defaultCategory ? "selected" : ""}>${escapeHtml(c.name)}</option>`
                      )
                      .join("")}
                  </select>
                </div>
                <div class="ts-field">
                  <label class="ts-label" for="q-style">Garment Style / Fabric *</label>
                  <input class="ts-input" id="q-style" name="garmentStyle" value="${escapeHtml(defaultStyle)}" placeholder="e.g. 220 GSM Polo, 240 GSM Oversized" />
                </div>
              </div>

              <div class="ts-form-grid ts-form-grid--2">
                <div class="ts-field">
                  <label class="ts-label" for="q-print">Branding / Print Method *</label>
                  <select class="ts-select" id="q-print" name="printMethod">
                    ${printMethods
                      .map(
                        (pm) =>
                          `<option value="${escapeHtml(pm.name)}" ${pm.name === defaultPrint ? "selected" : ""}>${escapeHtml(pm.name)} (MOQ ${escapeHtml(pm.moq)})</option>`
                      )
                      .join("")}
                    <option value="Blank / No Print">Blank Garments Only (No Print)</option>
                  </select>
                </div>
                <div class="ts-field">
                  <label class="ts-label" for="q-qty">Estimated Quantity (Pieces) *</label>
                  <input class="ts-input font-mono" id="q-qty" name="quantity" type="number" min="15" value="50" required />
                  <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;">
                    ${[20, 50, 100, 250, 500]
                      .map(
                        (n) =>
                          `<button type="button" class="ts-pill-btn" style="min-height:30px;padding:2px 10px;font-size:0.75rem;" data-qty-preset="${n}">${n} pcs</button>`
                      )
                      .join("")}
                  </div>
                </div>
              </div>

              <div class="ts-field">
                <span class="ts-label">Print / Embroidery Placements</span>
                <div style="display:flex;flex-wrap:wrap;gap:8px;">
                  ${PLACEMENT_OPTIONS.map(
                    (pl, idx) => `
                    <label style="display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border:1px solid var(--border-subtle);border-radius:var(--radius-sm);background:var(--bb-ice);cursor:pointer;font-size:0.85rem;">
                      <input type="checkbox" name="placements" value="${escapeHtml(pl)}" ${idx === 0 ? "checked" : ""} />
                      <span>${escapeHtml(pl)}</span>
                    </label>`
                  ).join("")}
                </div>
              </div>

              <div class="ts-form-grid ts-form-grid--2">
                <div class="ts-field">
                  <label class="ts-label" for="q-city">Delivery City / District</label>
                  <input class="ts-input" id="q-city" name="deliveryCity" placeholder="e.g. Colombo, Homagama, Kandy" />
                </div>
                <div class="ts-field">
                  <label class="ts-label" for="q-date">Target Delivery Date</label>
                  <input class="ts-input" id="q-date" name="targetDate" type="date" />
                </div>
              </div>

              <div class="ts-field">
                <label class="ts-label" for="q-artwork">Artwork / Logo Link (Google Drive, Canva, or URL)</label>
                <input class="ts-input" id="q-artwork" name="artworkUrl" placeholder="https://... (optional — or send on WhatsApp)" />
              </div>

              <label style="display:inline-flex;align-items:center;gap:8px;font-size:0.875rem;cursor:pointer;">
                <input type="checkbox" id="q-design-help" name="needsDesignHelp" />
                <span>I need Thread &amp; Stitch help preparing print-ready artwork or mockup</span>
              </label>

              <div class="ts-field">
                <label class="ts-label" for="q-message">Size Breakdown &amp; Project Notes</label>
                <textarea class="ts-textarea" id="q-message" name="message" placeholder="Colors preferred, size mix (XS-XXL), collar trim details, or event deadline..."></textarea>
              </div>

              <button type="submit" id="q-submit-btn" class="btn btn-primary btn-lg btn-block">
                ${escapeHtml(quotePage.submitLabel || "Request Quotation")}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  `;

  const form = document.getElementById("ts-quote-form");
  const estOutput = document.getElementById("quote-estimator-output");
  const feedback = document.getElementById("quote-form-feedback");

  function getSelectedPlacements() {
    return Array.from(form.querySelectorAll('input[name="placements"]:checked')).map((el) => el.value);
  }

  function updateEstimate() {
    const qty = Math.max(1, Number(document.getElementById("q-qty")?.value) || 50);
    const garmentStyle =
      `${document.getElementById("q-category")?.value || ""} ${document.getElementById("q-style")?.value || ""}`;
    const printMethod = document.getElementById("q-print")?.value || "";
    const placements = getSelectedPlacements();
    const est = estimateQuotePricing({ garmentStyle, printMethod, placements, quantity: qty });

    if (estOutput) {
      estOutput.innerHTML = `
        <div style="display:grid;gap:10px;">
          <div style="padding:12px;border-radius:var(--radius-sm);background:rgba(255,255,255,0.08);border:1px solid var(--border-dark);">
            <div style="font-size:0.75rem;color:var(--bb-silver);text-transform:uppercase;">Estimated Unit Price</div>
            <div class="font-mono" style="font-size:1.3rem;font-weight:800;color:var(--bb-sky);margin-top:4px;">
              ${escapeHtml(formatLkr(est.unitLowLkr, symbol))} – ${escapeHtml(formatLkr(est.unitHighLkr, symbol))}
            </div>
          </div>
          <div style="padding:12px;border-radius:var(--radius-sm);background:rgba(255,255,255,0.08);border:1px solid var(--border-dark);">
            <div style="font-size:0.75rem;color:var(--bb-silver);text-transform:uppercase;">Estimated Total (${qty} pcs)</div>
            <div class="font-mono" style="font-size:1.2rem;font-weight:800;color:#fff;margin-top:4px;">
              ${escapeHtml(formatLkr(est.totalLowLkr, symbol))} – ${escapeHtml(formatLkr(est.totalHighLkr, symbol))}
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:0.82rem;color:var(--text-on-dark-body);">
            <span>Volume Discount Applied:</span>
            <strong class="font-mono" style="color:var(--bb-sky);">${est.discountPercent}%</strong>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:0.82rem;color:var(--text-on-dark-body);">
            <span>Typical Turnaround:</span>
            <strong>${escapeHtml(est.turnaroundLabel)}</strong>
          </div>
        </div>
      `;
    }
  }

  form?.addEventListener("input", updateEstimate);
  form?.addEventListener("change", updateEstimate);
  main.querySelectorAll("[data-qty-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById("q-qty");
      if (input) input.value = btn.getAttribute("data-qty-preset");
      updateEstimate();
    });
  });
  updateEstimate();

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!feedback) return;
    feedback.innerHTML = "";

    const fd = new FormData(form);
    const name = String(fd.get("name") || "").trim();
    const phone = String(fd.get("phone") || "").trim();
    if (name.length < 2) {
      feedback.innerHTML = `<div class="ts-alert ts-alert--error">Please enter your full name.</div>`;
      return;
    }
    if (!isValidSriLankaMobile(phone)) {
      feedback.innerHTML = `<div class="ts-alert ts-alert--error">Please enter a valid Sri Lankan mobile number (e.g., 074 113 4881).</div>`;
      return;
    }

    const submitBtn = document.getElementById("q-submit-btn");
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Submitting Quote Request...";
    }

    try {
      const record = await submitInquiry({
        type: "quote",
        name,
        phone,
        email: fd.get("email"),
        company: fd.get("company"),
        category: fd.get("category"),
        garmentStyle: fd.get("garmentStyle"),
        printMethod: fd.get("printMethod"),
        placements: getSelectedPlacements(),
        quantity: Number(fd.get("quantity") || 50),
        productSlug: preselectProductSlug || undefined,
        deliveryCity: fd.get("deliveryCity"),
        targetDate: fd.get("targetDate"),
        artworkUrl: fd.get("artworkUrl"),
        needsDesignHelp: Boolean(fd.get("needsDesignHelp")),
        message: fd.get("message")
      });

      showToast(`Quote ${record.referenceNumber} submitted!`, "success");
      feedback.innerHTML = `
        <div class="ts-alert ts-alert--success">
          <strong>Quote Request Received!</strong> Reference: <span class="font-mono">${escapeHtml(record.referenceNumber)}</span><br/>
          Our Homagama production team will review your requirements and respond shortly.
          <div style="margin-top:12px;">
            <a href="${escapeHtml(record.whatsappSummaryUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">Send Summary &amp; Logo on WhatsApp</a>
          </div>
        </div>
      `;
      form.reset();
      updateEstimate();
    } catch (err) {
      feedback.innerHTML = `<div class="ts-alert ts-alert--error">${escapeHtml(err?.message || "Could not submit quotation.")}</div>`;
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = quotePage.submitLabel || "Request Quotation";
      }
    }
  });
}

if (document.body?.dataset?.page === "custom-orders") {
  mountQuoteExperience({ pageKey: "customOrders", showPrintMethods: true }).catch((err) =>
    console.error("[CustomOrdersPage]", err)
  );
}
