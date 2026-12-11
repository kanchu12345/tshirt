/**
 * Thread & Stitch — About Workshop Page Controller (100% CMS-Driven)
 */

import { resolveAssetUrl, resolveRouteHref } from "../path-utils.js";
import { initStorefrontShell } from "../shell.js?v=20261211u";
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
          ? `<img class="ts-page-hero__bg" data-cms-path="pages.about.bannerImageUrl" data-cms-type="image" data-cms-label="About Page Top Banner" src="${escapeHtml(resolveAssetUrl(about.bannerImageUrl))}" alt="${escapeHtml(about.bannerImageAlt || about.heading || "")}" />`
          : ""
      }
      <div class="container-page ts-page-hero__inner">
        <nav class="ts-breadcrumbs" aria-label="Breadcrumb">
          <a href="${escapeHtml(resolveRouteHref("/"))}">Home</a>
          <span aria-hidden="true">/</span>
          <span>About Us</span>
        </nav>
        ${about.eyebrow ? `<span class="bb-eyebrow-dark" data-cms-path="pages.about.eyebrow" data-cms-label="About Top Small Label">${escapeHtml(about.eyebrow)}</span>` : ""}
        <h1 class="heading-h1" data-cms-path="pages.about.heading" data-cms-label="About Main Heading">${escapeHtml(about.heading || "")}</h1>
        ${about.subtitle ? `<p data-cms-path="pages.about.subtitle" data-cms-label="About Subtitle">${escapeHtml(about.subtitle)}</p>` : ""}
      </div>
    </section>

    <section class="section-pad section-white">
      <div class="container-page">
        <div class="ts-split-2">
          <div>
            <span class="bb-eyebrow-light">Our Story</span>
            <h2 class="heading-h2" style="margin-top:8px;" data-cms-path="pages.about.introTitle" data-cms-label="Story Heading">${escapeHtml(about.introTitle || "")}</h2>
            ${(about.introParagraphs || [])
              .map((p, idx) => `<p class="text-secondary" style="margin:14px 0 0;line-height:1.7;" data-cms-path="pages.about.introParagraphs.${idx}" data-cms-label="Story Paragraph ${idx + 1}">${escapeHtml(p)}</p>`)
              .join("")}
          </div>
          <div class="ts-card ts-card--navy dark-surface">
            <span class="bb-eyebrow-dark">Workshop Address</span>
            <h3 class="heading-h3" style="color:#fff;margin-top:10px;" data-cms-path="pages.about.locationHighlight.title" data-cms-label="Workshop Card Heading">${escapeHtml(about.locationHighlight?.title || "Visit Our Workshop")}</h3>
            <p style="color:var(--text-on-dark-body);margin:10px 0 4px;" data-cms-path="siteSettings.address" data-cms-label="Workshop Address (Auto-updates All Pages)">${escapeHtml(s.address || about.locationHighlight?.address || "")}</p>
            <p style="color:var(--bb-silver);margin:0 0 18px;font-size:0.875rem;" data-cms-path="siteSettings.openingHours" data-cms-label="Opening Hours (Auto-updates All Pages)">${escapeHtml(s.openingHours || about.locationHighlight?.hours || "")}</p>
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
              (cap, idx) => `
              <div class="ts-card" style="border-top:3px solid var(--bb-cobalt);">
                <h3 class="heading-h3" style="margin-bottom:8px;" data-cms-path="pages.about.capabilities.${idx}.title" data-cms-label="Capability ${idx + 1} Title">${escapeHtml(cap.title)}</h3>
                <p class="text-secondary" style="margin:0;font-size:0.875rem;" data-cms-path="pages.about.capabilities.${idx}.description" data-cms-label="Capability ${idx + 1} Description">${escapeHtml(cap.description)}</p>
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
              (st, idx) => `
              <div class="ts-pillar bb-pillar-card dark-surface">
                <div class="font-mono" style="font-size:1.5rem;font-weight:800;color:var(--bb-sky);margin-bottom:10px;">${escapeHtml(st.step)}</div>
                <h3 class="heading-h3" data-cms-path="pages.about.processSteps.${idx}.title" data-cms-label="Step ${idx + 1} Title">${escapeHtml(st.title)}</h3>
                <p style="margin-top:8px;" data-cms-path="pages.about.processSteps.${idx}.description" data-cms-label="Step ${idx + 1} Description">${escapeHtml(st.description)}</p>
              </div>`
            )
            .join("")}
        </div>
      </div>
    </section>
  `;
}

initAboutPage().catch((err) => console.error("[AboutPage]", err));
