/**
 * Thread & Stitch — Size Guide Page Controller (CM / Inches Toggle)
 */

import { buildWhatsAppUrl } from "../format.js";
import { resolveRouteHref } from "../path-utils.js";
import { initStorefrontShell } from "../shell.js?v=20261211u";
import { escapeHtml } from "../store.js";

async function initSizeGuidePage() {
  const { cms } = await initStorefrontShell({ activePage: "size-guide" });
  const main = document.getElementById("main-content");
  if (!main) return;

  const sg = cms.pages?.sizeGuide || {};
  const s = cms.siteSettings || {};
  const tables = Array.isArray(sg.tables) ? sg.tables : [];
  let unit = "cm";

  document.title = `${sg.heading || "Size Guide"} | ${s.brandName || "Thread & Stitch"}`;

  const waHref =
    s.whatsappUrl ||
    buildWhatsAppUrl(`Hi ${s.brandName || "Thread & Stitch"}, I need sizing advice for a bulk order.`, s.whatsappInternational);

  function render() {
    main.innerHTML = `
      <section class="ts-page-hero dark-surface">
        <div class="container-page ts-page-hero__inner">
          <nav class="ts-breadcrumbs" aria-label="Breadcrumb">
            <a href="${escapeHtml(resolveRouteHref("/"))}">Home</a>
            <span aria-hidden="true">/</span>
            <span>Size Guide</span>
          </nav>
          ${sg.eyebrow ? `<span class="bb-eyebrow-dark" data-cms-path="pages.sizeGuide.eyebrow" data-cms-label="Size Guide Small Label">${escapeHtml(sg.eyebrow)}</span>` : ""}
          <h1 class="heading-h1" data-cms-path="pages.sizeGuide.heading" data-cms-label="Size Guide Main Heading">${escapeHtml(sg.heading || "Size Guide")}</h1>
          ${sg.subtitle ? `<p data-cms-path="pages.sizeGuide.subtitle" data-cms-label="Size Guide Subtitle">${escapeHtml(sg.subtitle)}</p>` : ""}
        </div>
      </section>

      <section class="section-pad section-ice">
        <div class="container-page" style="max-width:960px;">
          <div class="ts-card" style="margin-bottom:24px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;">
            <div style="max-width:560px;">
              <strong style="font-family:var(--font-display);color:var(--bb-navy-deep);">How to Measure Flat-Lay</strong>
              <p class="text-secondary" style="margin:4px 0 0;font-size:0.875rem;" data-cms-path="pages.sizeGuide.flatLayTip" data-cms-label="How to Measure Tip">${escapeHtml(sg.flatLayTip || "")}</p>
            </div>
            <div class="ts-pills-row" style="margin:0;">
              <button type="button" class="ts-pill-btn ${unit === "cm" ? "is-active" : ""}" data-unit="cm">Centimeters (cm)</button>
              <button type="button" class="ts-pill-btn ${unit === "in" ? "is-active" : ""}" data-unit="in">Inches (in)</button>
            </div>
          </div>

          ${tables
            .map((t) => {
              const rows = Array.isArray(t[unit]) ? t[unit] : [];
              const cols = Array.isArray(t.columns) ? t.columns : ["Size", "Chest", "Length", "Shoulder"];
              return `
                <div class="ts-card" style="margin-bottom:24px;">
                  <h2 class="heading-h3">${escapeHtml(t.title)}</h2>
                  ${t.note ? `<p class="text-muted" style="margin:4px 0 14px;font-size:0.875rem;">${escapeHtml(t.note)}</p>` : ""}
                  <div class="ts-table-wrap">
                    <table class="ts-table">
                      <thead>
                        <tr>
                          ${cols
                            .map(
                              (col, idx) =>
                                `<th>${escapeHtml(col)}${idx > 0 ? ` (${unit})` : ""}</th>`
                            )
                            .join("")}
                        </tr>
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

          <div class="ts-alert ts-alert--info" style="margin-bottom:20px;" data-cms-path="pages.sizeGuide.garmentVsBodyNote" data-cms-label="Measurement Tolerance Note">
            ${escapeHtml(sg.garmentVsBodyNote || "")}
          </div>

          <div class="ts-card ts-card--navy dark-surface" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;">
            <div style="max-width:580px;">
              <h3 class="heading-h3" style="color:#fff;">Need a Physical Size Set?</h3>
              <p style="margin:6px 0 0;color:var(--text-on-dark-body);font-size:0.9rem;" data-cms-path="pages.sizeGuide.exchangeReassurance" data-cms-label="Physical Sample Size Set Note">${escapeHtml(sg.exchangeReassurance || "")}</p>
            </div>
            <a href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">WhatsApp ${escapeHtml(s.whatsapp || "")}</a>
          </div>
        </div>
      </section>
    `;

    main.querySelectorAll("[data-unit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        unit = btn.getAttribute("data-unit") || "cm";
        render();
      });
    });
  }

  render();
}

initSizeGuidePage().catch((err) => console.error("[SizeGuidePage]", err));
