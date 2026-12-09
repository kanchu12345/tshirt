/**
 * Thread & Stitch — About Workshop Page Controller (100% CMS-Driven)
 */

import { resolveAssetUrl, resolveRouteHref } from "../path-utils.js";
import { initStorefrontShell } from "../shell.js";
import { escapeHtml } from "../store.js";

async function initAboutPage() {
  const { cms } = await initStorefrontShell({ activePage: "about" });
  const main = document.getElementById("main-content");
  if (!main) return;

  const about = cms.pages?.about || {};
  const s = cms.siteSettings || {};
  document.title = `${about.heading || "About Us"} | ${s.brandName || "Thread & Stitch"}`;

  main.innerHTML = `
    <section class="ts-page-hero dark-surface">
      ${
        about.bannerImageUrl
          ? `<img class="ts-page-hero__bg" src="${escapeHtml(resolveAssetUrl(about.bannerImageUrl))}" alt="${escapeHtml(about.bannerImageAlt || about.heading || "")}" />`
          : ""
      }
      <div class="container-page ts-page-hero__inner">
        <nav class="ts-breadcrumbs" aria-label="Breadcrumb">
          <a href="${escapeHtml(resolveRouteHref("/"))}">Home</a>
          <span aria-hidden="true">/</span>
          <span>About Us</span>
        </nav>
        ${about.eyebrow ? `<span class="bb-eyebrow-dark">${escapeHtml(about.eyebrow)}</span>` : ""}
        <h1 class="heading-h1">${escapeHtml(about.heading || "")}</h1>
        ${about.subtitle ? `<p>${escapeHtml(about.subtitle)}</p>` : ""}
      </div>
    </section>

    <section class="section-pad section-white">
      <div class="container-page">
        <div class="ts-split-2">
          <div>
            <span class="bb-eyebrow-light">Our Story</span>
            <h2 class="heading-h2" style="margin-top:8px;">${escapeHtml(about.introTitle || "")}</h2>
            ${(about.introParagraphs || [])
              .map((p) => `<p class="text-secondary" style="margin:14px 0 0;line-height:1.7;">${escapeHtml(p)}</p>`)
              .join("")}
          </div>
          <div class="ts-card ts-card--navy dark-surface">
            <span class="bb-eyebrow-dark">Workshop Address</span>
            <h3 class="heading-h3" style="color:#fff;margin-top:10px;">${escapeHtml(about.locationHighlight?.title || "Visit Our Workshop")}</h3>
            <p style="color:var(--text-on-dark-body);margin:10px 0 4px;">${escapeHtml(about.locationHighlight?.address || s.address || "")}</p>
            <p style="color:var(--bb-silver);margin:0 0 18px;font-size:0.875rem;">${escapeHtml(about.locationHighlight?.hours || s.openingHours || "")}</p>
            <div style="display:flex;flex-wrap:wrap;gap:10px;">
              <a href="${escapeHtml(resolveRouteHref(about.locationHighlight?.ctaHref || "/contact"))}" class="btn btn-white btn-sm">${escapeHtml(about.locationHighlight?.ctaLabel || "Contact Us")}</a>
              <a href="${escapeHtml(resolveRouteHref("/custom-orders"))}" class="btn btn-ghost-light btn-sm">Request Bulk Quote</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section-pad section-ice">
      <div class="container-page">
        <div class="section-header section-header--center">
          <span class="bb-eyebrow-light">In-House Capabilities</span>
          <h2 class="heading-h2" style="margin-top:6px;">Controlled Quality From Bolt to Dispatch</h2>
        </div>
        <div class="ts-cat-grid">
          ${(about.capabilities || [])
            .map(
              (cap) => `
              <div class="ts-card" style="border-top:3px solid var(--bb-cobalt);">
                <h3 class="heading-h3" style="margin-bottom:8px;">${escapeHtml(cap.title)}</h3>
                <p class="text-secondary" style="margin:0;font-size:0.875rem;">${escapeHtml(cap.description)}</p>
              </div>`
            )
            .join("")}
        </div>
      </div>
    </section>

    <section class="section-pad section-white">
      <div class="container-page">
        <div class="section-header section-header--center">
          <span class="bb-eyebrow-light">Production Process</span>
          <h2 class="heading-h2" style="margin-top:6px;">How Your Custom Order Moves</h2>
        </div>
        <div class="ts-cat-grid">
          ${(about.processSteps || [])
            .map(
              (st) => `
              <div class="ts-pillar bb-pillar-card dark-surface">
                <div class="font-mono" style="font-size:1.5rem;font-weight:800;color:var(--bb-sky);margin-bottom:10px;">${escapeHtml(st.step)}</div>
                <h3 class="heading-h3">${escapeHtml(st.title)}</h3>
                <p style="margin-top:8px;">${escapeHtml(st.description)}</p>
              </div>`
            )
            .join("")}
        </div>
      </div>
    </section>
  `;
}

initAboutPage().catch((err) => console.error("[AboutPage]", err));
