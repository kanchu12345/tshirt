/**
 * Thread & Stitch — FAQ Page Controller (100% CMS-Driven)
 */

import { getQueryParam, resolveAssetUrl, resolveRouteHref } from "../path-utils.js";
import { initStorefrontShell } from "../shell.js?v=20261211u";
import { escapeHtml } from "../store.js";

async function initFaqPage() {
  const { cms } = await initStorefrontShell({ activePage: "faq" });
  const main = document.getElementById("main-content");
  if (!main) return;

  const faqPage = cms.pages?.faq || {};
  const s = cms.siteSettings || {};
  const faqs = [...(cms.faqs || [])].sort(
    (a, b) => (Number(a.displayOrder) || 99) - (Number(b.displayOrder) || 99)
  );
  const categories = ["All", ...Array.from(new Set(faqs.map((f) => f.category).filter(Boolean)))];

  let activeCat = getQueryParam("category") || "All";
  if (!categories.includes(activeCat)) activeCat = "All";

  document.title = `${faqPage.heading || "FAQ"} | ${s.brandName || "Thread & Stitch"}`;

  function render() {
    const visibleFaqs =
      activeCat === "All" ? faqs : faqs.filter((f) => f.category === activeCat);

    main.innerHTML = `
      <section class="ts-page-hero dark-surface">
        ${
          faqPage.bannerImageUrl
            ? `<img class="ts-page-hero__bg" data-cms-path="pages.faq.bannerImageUrl" data-cms-type="image" data-cms-label="FAQ Top Banner" src="${escapeHtml(resolveAssetUrl(faqPage.bannerImageUrl))}" alt="${escapeHtml(faqPage.bannerImageAlt || faqPage.heading || "")}" />`
            : ""
        }
        <div class="container-page ts-page-hero__inner">
          <nav class="ts-breadcrumbs" aria-label="Breadcrumb">
            <a href="${escapeHtml(resolveRouteHref("/"))}">Home</a>
            <span aria-hidden="true">/</span>
            <span>FAQ</span>
          </nav>
          ${faqPage.eyebrow ? `<span class="bb-eyebrow-dark" data-cms-path="pages.faq.eyebrow" data-cms-label="FAQ Top Small Label">${escapeHtml(faqPage.eyebrow)}</span>` : ""}
          <h1 class="heading-h1" data-cms-path="pages.faq.heading" data-cms-label="FAQ Main Heading">${escapeHtml(faqPage.heading || "Frequently Asked Questions")}</h1>
          ${faqPage.subtitle ? `<p data-cms-path="pages.faq.subtitle" data-cms-label="FAQ Subtitle">${escapeHtml(faqPage.subtitle)}</p>` : ""}
        </div>
      </section>

      <section class="section-pad section-ice">
        <div class="container-page">
          <div class="ts-pills-row" style="justify-content:center;margin-bottom:28px;">
            ${categories
              .map(
                (cat) =>
                  `<button type="button" class="ts-pill-btn ${cat === activeCat ? "is-active" : ""}" data-faq-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
              )
              .join("")}
          </div>

          <div class="ts-faq-list" id="faq-accordion">
            ${visibleFaqs
              .map(
                (f, idx) => `
                <div class="ts-faq-item ${idx === 0 ? "is-open" : ""}">
                  <button type="button" class="ts-faq-trigger" aria-expanded="${idx === 0 ? "true" : "false"}">
                    <span>${escapeHtml(f.question)}</span>
                    <svg class="ts-faq-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
                  </button>
                  <div class="ts-faq-body">
                    <div style="font-size:0.75rem;font-weight:700;color:var(--bb-cobalt);text-transform:uppercase;margin-bottom:6px;">${escapeHtml(f.category || "")}</div>
                    ${escapeHtml(f.answer)}
                  </div>
                </div>`
              )
              .join("")}
          </div>

          <div class="ts-card ts-card--navy dark-surface" style="max-width:860px;margin:36px auto 0;text-align:center;">
            <h2 class="heading-h3" style="color:#fff;">${escapeHtml(faqPage.bottomCtaTitle || "Still Have a Question?")}</h2>
            <p style="color:var(--text-on-dark-body);margin:8px auto 18px;max-width:560px;">${escapeHtml(faqPage.bottomCtaBody || "")}</p>
            <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
              <a href="${escapeHtml(resolveRouteHref(faqPage.bottomCtaHref || "/contact"))}" class="btn btn-white">${escapeHtml(faqPage.bottomCtaLabel || "Contact Us")}</a>
              <a href="${escapeHtml(resolveRouteHref("/get-a-quote"))}" class="btn btn-ghost-light">Request Quote</a>
            </div>
          </div>
        </div>
      </section>
    `;

    main.querySelectorAll("[data-faq-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCat = btn.getAttribute("data-faq-cat") || "All";
        render();
      });
    });

    main.querySelectorAll("#faq-accordion .ts-faq-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".ts-faq-item");
        const open = item?.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });
  }

  render();
}

initFaqPage().catch((err) => console.error("[FaqPage]", err));
