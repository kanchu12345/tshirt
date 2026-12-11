/**
 * Thread & Stitch — Portfolio Gallery Page Controller (Filter Tabs + Lightbox)
 */

import { getQueryParam, resolveAssetUrl, resolveRouteHref } from "../path-utils.js";
import { initStorefrontShell } from "../shell.js?v=20261211u";
import { escapeHtml } from "../store.js";

async function initGalleryPage() {
  const { cms } = await initStorefrontShell({ activePage: "gallery" });
  const main = document.getElementById("main-content");
  if (!main) return;

  const gallery = cms.pages?.gallery || {};
  const s = cms.siteSettings || {};
  const items = Array.isArray(gallery.items) ? gallery.items : [];
  const tags = ["All", ...Array.from(new Set(items.map((i) => i.category).filter(Boolean)))];

  let activeTag = getQueryParam("tag") || "All";
  if (!tags.includes(activeTag)) activeTag = "All";

  document.title = `${gallery.heading || "Portfolio Gallery"} | ${s.brandName || "Thread & Stitch"}`;

  function openLightbox(item) {
    let modal = document.getElementById("ts-gallery-lightbox");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "ts-gallery-lightbox";
      modal.className = "ts-backdrop";
      document.body.appendChild(modal);
    }
    modal.innerHTML = `
      <div class="ts-modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(item.title)}">
        <div class="ts-modal__header">
          <h2 style="margin:0;font-family:var(--font-display);font-size:1rem;">${escapeHtml(item.title)}</h2>
          <button type="button" class="btn-icon" id="ts-lb-close" aria-label="Close preview">✕</button>
        </div>
        <div class="ts-modal__body">
          <img src="${escapeHtml(resolveAssetUrl(item.imageUrl))}" alt="${escapeHtml(item.alt || item.title)}" style="width:100%;max-height:62dvh;object-fit:contain;border-radius:var(--radius-sm);background:var(--bb-ice);" />
          <div style="margin-top:14px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
            <div>
              <div style="font-weight:700;color:var(--bb-cobalt);font-size:0.85rem;">${escapeHtml(item.category)} · ${escapeHtml(item.printMethod)}</div>
              <div class="text-muted" style="font-size:0.85rem;margin-top:2px;">${escapeHtml(item.clientType || "")}</div>
            </div>
            <a href="${escapeHtml(resolveRouteHref("/get-a-quote"))}" class="btn btn-primary btn-sm">Request Similar Order</a>
          </div>
        </div>
      </div>
    `;
    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";

    const close = () => {
      modal.classList.remove("is-open");
      document.body.style.overflow = "";
    };
    modal.querySelector("#ts-lb-close")?.addEventListener("click", close);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });
  }

  function render() {
    const visible = activeTag === "All" ? items : items.filter((i) => i.category === activeTag);

    main.innerHTML = `
      <section class="ts-page-hero dark-surface">
        ${
          gallery.bannerImageUrl
            ? `<img class="ts-page-hero__bg" data-cms-path="pages.gallery.bannerImageUrl" data-cms-type="image" data-cms-label="Gallery Top Banner" src="${escapeHtml(resolveAssetUrl(gallery.bannerImageUrl))}" alt="${escapeHtml(gallery.bannerImageAlt || gallery.heading || "")}" />`
            : ""
        }
        <div class="container-page ts-page-hero__inner">
          <nav class="ts-breadcrumbs" aria-label="Breadcrumb">
            <a href="${escapeHtml(resolveRouteHref("/"))}">Home</a>
            <span aria-hidden="true">/</span>
            <span>Gallery</span>
          </nav>
          ${gallery.eyebrow ? `<span class="bb-eyebrow-dark" data-cms-path="pages.gallery.eyebrow" data-cms-label="Gallery Top Small Label">${escapeHtml(gallery.eyebrow)}</span>` : ""}
          <h1 class="heading-h1" data-cms-path="pages.gallery.heading" data-cms-label="Gallery Main Heading">${escapeHtml(gallery.heading || "Portfolio Gallery")}</h1>
          ${gallery.subtitle ? `<p data-cms-path="pages.gallery.subtitle" data-cms-label="Gallery Subtitle">${escapeHtml(gallery.subtitle)}</p>` : ""}
        </div>
      </section>

      <section class="section-pad section-ice">
        <div class="container-page">
          <div class="ts-pills-row" style="justify-content:center;margin-bottom:28px;">
            ${tags
              .map(
                (t) =>
                  `<button type="button" class="ts-pill-btn ${t === activeTag ? "is-active" : ""}" data-gal-tag="${escapeHtml(t)}">${escapeHtml(t)}</button>`
              )
              .join("")}
          </div>

          <div class="ts-gallery-grid">
            ${visible
              .map(
                (item) => `
                <button type="button" class="ts-gallery-card" data-gal-id="${escapeHtml(item.id)}">
                  <img src="${escapeHtml(resolveAssetUrl(item.imageUrl))}" alt="${escapeHtml(item.alt || item.title)}" loading="lazy" />
                  <div class="ts-gallery-card__body">
                    <span class="bb-eyebrow-light" style="font-size:0.7rem;">${escapeHtml(item.category || "")}</span>
                    <h2 class="heading-h3" style="font-size:1rem;margin:4px 0;">${escapeHtml(item.title)}</h2>
                    <div class="text-secondary" style="font-size:0.82rem;">${escapeHtml(item.printMethod || "")}</div>
                    ${item.clientType ? `<div class="text-muted" style="font-size:0.78rem;margin-top:4px;">${escapeHtml(item.clientType)}</div>` : ""}
                  </div>
                </button>`
              )
              .join("")}
          </div>
        </div>
      </section>
    `;

    main.querySelectorAll("[data-gal-tag]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTag = btn.getAttribute("data-gal-tag") || "All";
        render();
      });
    });

    main.querySelectorAll("[data-gal-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = items.find((i) => i.id === btn.getAttribute("data-gal-id"));
        if (found) openLightbox(found);
      });
    });
  }

  render();
}

initGalleryPage().catch((err) => console.error("[GalleryPage]", err));
