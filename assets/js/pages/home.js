/**
 * Thread & Stitch — Homepage Controller (100% CMS-Driven, tshirt.lk Parity)
 */

import { buildWhatsAppUrl } from "../format.js";
import { resolveAssetUrl, resolveRouteHref } from "../path-utils.js";
import { initStorefrontShell } from "../shell.js";
import { bindProductCardEvents, escapeHtml, renderProductCard } from "../store.js";

function renderPillarIcon(iconName) {
  const key = String(iconName || "").toLowerCase();
  if (key === "truck") {
    return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>`;
  }
  if (key === "phone") {
    return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`;
  }
  return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`;
}

function renderStars(count = 5) {
  const n = Math.max(1, Math.min(5, Number(count) || 5));
  return Array.from({ length: n })
    .map(
      () =>
        `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`
    )
    .join("");
}

function toYouTubeEmbedUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  try {
    const u = new URL(trimmed);
    if (u.hostname.includes("youtu.be")) {
      const id = u.pathname.replace(/^\/+/, "").split("/")[0];
      return id ? `https://www.youtube.com/embed/${id}` : "";
    }
    if (u.hostname.includes("youtube.com")) {
      if (u.pathname.startsWith("/embed/")) return trimmed;
      const v = u.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${v}`;
    }
  } catch {
    return "";
  }
  return "";
}

function formatHighlightHeading(heading) {
  const clean = String(heading || "We do what you Need?").trim();
  const parts = clean.split(/\s+/);
  if (parts.length <= 1) {
    return `<span class="ts-need-highlight">${escapeHtml(clean)}</span>`;
  }
  const last = parts.pop();
  return `${escapeHtml(parts.join(" "))} <span class="ts-need-highlight">${escapeHtml(last)}</span>`;
}

async function initHomePage() {
  const { cms } = await initStorefrontShell({ activePage: "home" });
  const main = document.getElementById("main-content");
  if (!main) return;

  const slides = (cms.heroSlides || []).filter((s) => s.isVisible !== false);
  const mobileCards = (cms.mobilePromoCards || []).filter((c) => c.isVisible !== false);
  const hs = cms.homeSections || {};
  const welcome = hs.welcomeAbout || {};
  const catHead = hs.categoriesHeading || {};
  const featHead = hs.featuredProducts || {};
  const pillars = hs.trustPillars || {};
  const midCta = hs.midPageCtaBanner || {};
  const clientsHead = hs.valueCustomers || {};
  const testHead = hs.testimonials || {};
  const corpSpotlight = hs.corporateSpotlight || {
    corpEyebrow: "Best Quality With Top Designs",
    corpHeading: "Best Corporate T-Shirts",
    corpBody:
      "Transform your brand image with custom corporate tees and polo shirts. Tailored for businesses, offices, and schools across Sri Lanka with precision embroidery, screen printing, and DTF logo decorating methods plus island-wide delivery.",
    corpCtaLabel: "Explore Corporate Tees",
    corpCtaHref: "/shop/polo-shirts",
    corpImageUrl: "/images/tshirt-lk/polo-midnight-navy.jpg",
    subEyebrow: "Vibrant & Breathable Sportswear",
    subHeading: "High Quality Sublimation T-Shirts",
    subBody:
      "Elevate your team's style on and off the field. Our full-sublimation printed jerseys and t-shirts are crafted for sports clubs, schools, and cricket teams — delivering long-lasting vibrant color, personalized names/numbers, and all-day comfort.",
    subCtaLabel: "Explore Sublimation Jerseys",
    subCtaHref: "/shop/sportswear",
    subImageUrl: "/images/tshirt-lk/cat-jersey.jpg"
  };
  const galleryWorks = (cms.pages?.gallery?.items || []).slice(0, 8);

  const categories = [...(cms.categories || [])]
    .filter((c) => c.isVisible !== false)
    .sort((a, b) => (Number(a.displayOrder) || 99) - (Number(b.displayOrder) || 99));

  const featuredProducts = (cms.products || [])
    .filter((p) => p.isVisible !== false && p.featured)
    .slice(0, 8);
  const displayProducts =
    featuredProducts.length > 0
      ? featuredProducts
      : (cms.products || []).filter((p) => p.isVisible !== false).slice(0, 8);

  const clientLogos = cms.clientLogos || [];
  const testimonials = (cms.testimonials || []).filter((t) => t.featured !== false);
  const homeFaqs = [...(cms.faqs || [])]
    .sort((a, b) => (Number(a.displayOrder) || 99) - (Number(b.displayOrder) || 99))
    .slice(0, 5);

  const firstSlide = slides[0] || {};
  const quoteBanner = hs.quoteBanner || {};
  const waHref =
    cms.siteSettings?.whatsappUrl ||
    quoteBanner.whatsappHref ||
    buildWhatsAppUrl(
      `Hi ${cms.siteSettings?.brandName || "Thread & Stitch"}, I would like to request a custom apparel quote.`,
      cms.siteSettings?.whatsappInternational
    );

  main.innerHTML = `
    <!-- 1A. Desktop Hero Slider Carousel (tshirt.lk Split-Panel Layout) -->
    <section class="ts-hero-desktop" aria-label="Featured Promotions">
      <div class="ts-hero-track" id="ts-hero-track">
        ${slides
          .map((slide, idx) => {
            const isFlipped = idx % 2 === 1;
            return `
            <div class="ts-hero-slide ${idx === 0 ? "is-active" : ""} ${isFlipped ? "ts-hero-slide--flipped" : ""}" data-slide-idx="${idx}">
              <div class="ts-hero-media">
                ${
                  slide.imageUrl
                    ? `<img class="ts-hero-bg" data-cms-path="heroSlides.${idx}.imageUrl" data-cms-type="image" data-cms-label="Hero Slide ${idx + 1} Image" src="${escapeHtml(resolveAssetUrl(slide.imageUrl))}" alt="${escapeHtml(slide.imageAlt || slide.title)}" ${idx === 0 ? "" : 'loading="lazy"'} />`
                    : ""
                }
              </div>
              <div class="ts-hero-panel">
                <div class="ts-hero-doodles" aria-hidden="true">
                  <svg class="ts-hero-doodle ts-hero-doodle--tl" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12 8 20l6 10 6-3v25h24V27l6 3 6-10-12-8-6 5h-12l-6-5Z"/></svg>
                  <svg class="ts-hero-doodle ts-hero-doodle--tr" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 38c0-12 9-20 20-20s20 8 20 20H12Z"/><path d="M46 38c6 0 11 2 12 5H10c0-3 4-5 10-5"/></svg>
                  <svg class="ts-hero-doodle ts-hero-doodle--bl" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="14" y="20" width="28" height="30" rx="4"/><path d="M42 26h6a6 6 0 0 1 0 12h-6"/><path d="M20 14c0-3 4-3 4 0m8 0c0-3 4-3 4 0"/></svg>
                  <svg class="ts-hero-doodle ts-hero-doodle--br" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 24h36l-3 28H17l-3-28Z"/><path d="M24 24v-4a8 8 0 0 1 16 0v4"/></svg>
                </div>
                <div class="ts-hero-content">
                  ${slide.eyebrow ? `<span class="ts-hero-eyebrow" data-cms-path="heroSlides.${idx}.eyebrow" data-cms-label="Hero Slide ${idx + 1} Eyebrow">${escapeHtml(slide.eyebrow)}</span>` : ""}
                  ${idx === 0 ? `<h1 class="heading-hero" data-cms-path="heroSlides.${idx}.title" data-cms-label="Hero Slide ${idx + 1} Title">${escapeHtml(slide.title)}</h1>` : `<h2 class="heading-hero" data-cms-path="heroSlides.${idx}.title" data-cms-label="Hero Slide ${idx + 1} Title">${escapeHtml(slide.title)}</h2>`}
                  ${slide.subtitle ? `<p data-cms-path="heroSlides.${idx}.subtitle" data-cms-label="Hero Slide ${idx + 1} Subtitle">${escapeHtml(slide.subtitle)}</p>` : ""}
                  <div class="ts-hero-actions">
                    ${
                      slide.ctaLabel
                        ? `<a href="${escapeHtml(resolveRouteHref(slide.ctaHref || "/shop"))}" class="ts-hero-btn ts-hero-btn--primary">${escapeHtml(slide.ctaLabel)}</a>`
                        : ""
                    }
                    ${
                      slide.secondaryCtaLabel
                        ? `<a href="${escapeHtml(resolveRouteHref(slide.secondaryCtaHref || "/custom-orders"))}" class="ts-hero-btn ts-hero-btn--secondary">${escapeHtml(slide.secondaryCtaLabel)}</a>`
                        : ""
                    }
                  </div>
                </div>
              </div>
            </div>`;
          })
          .join("")}
      </div>

      ${
        slides.length > 1
          ? `
          <button type="button" class="ts-hero-arrow ts-hero-arrow--prev" id="ts-hero-prev" aria-label="Previous slide">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <button type="button" class="ts-hero-arrow ts-hero-arrow--next" id="ts-hero-next" aria-label="Next slide">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
          </button>
          <div class="ts-hero-dots" role="tablist" aria-label="Hero slides">
            ${slides
              .map(
                (s, idx) =>
                  `<button type="button" class="ts-hero-dot ${idx === 0 ? "is-active" : ""}" data-hero-dot="${idx}" aria-label="Go to slide ${idx + 1}: ${escapeHtml(s.title)}"></button>`
              )
              .join("")}
          </div>`
          : ""
      }
    </section>

    <!-- 1B. Mobile Hero & Promo Cards (<1024px) -->
    <section class="ts-hero-mobile dark-surface" aria-label="Highlights">
      <div class="container-page">
        <div class="ts-hero-mobile__banner">
          ${
            firstSlide.imageUrl
              ? `<img class="ts-hero-mobile__banner-img" src="${escapeHtml(resolveAssetUrl(firstSlide.imageUrl))}" alt="${escapeHtml(firstSlide.imageAlt || firstSlide.title || "")}" />`
              : ""
          }
          <div class="ts-hero-scrim bb-hero-overlay" aria-hidden="true"></div>
          <div class="ts-hero-mobile__banner-body">
            ${firstSlide.eyebrow ? `<span class="bb-eyebrow-dark">${escapeHtml(firstSlide.eyebrow)}</span>` : ""}
            <h1>${escapeHtml(firstSlide.title || cms.siteSettings?.brandName || "")}</h1>
            ${firstSlide.subtitle ? `<p>${escapeHtml(firstSlide.subtitle)}</p>` : ""}
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              ${
                firstSlide.ctaLabel
                  ? `<a href="${escapeHtml(resolveRouteHref(firstSlide.ctaHref || "/shop"))}" class="btn btn-white btn-sm">${escapeHtml(firstSlide.ctaLabel)}</a>`
                  : ""
              }
              ${
                firstSlide.secondaryCtaLabel
                  ? `<a href="${escapeHtml(resolveRouteHref(firstSlide.secondaryCtaHref || "/custom-orders"))}" class="btn btn-ghost-light btn-sm">${escapeHtml(firstSlide.secondaryCtaLabel)}</a>`
                  : ""
              }
            </div>
          </div>
        </div>

        ${
          mobileCards.length > 0
            ? `
            <div class="ts-mobile-promo-grid">
              ${mobileCards
                .map(
                  (card) => `
                  <a href="${escapeHtml(resolveRouteHref(card.ctaHref || "/shop"))}" class="ts-mobile-promo-card">
                    ${
                      card.imageUrl
                        ? `<img src="${escapeHtml(resolveAssetUrl(card.imageUrl))}" alt="${escapeHtml(card.imageAlt || card.title)}" loading="lazy" />`
                        : ""
                    }
                    <div class="ts-mobile-promo-card__overlay" aria-hidden="true"></div>
                    <div class="ts-mobile-promo-card__content">
                      ${card.ctaLabel ? `<span class="ts-mobile-promo-card__eyebrow">${escapeHtml(card.ctaLabel)} →</span>` : ""}
                      <h2 class="ts-mobile-promo-card__title">${escapeHtml(card.title)}</h2>
                      ${card.subtitle ? `<p class="ts-mobile-promo-card__sub">${escapeHtml(card.subtitle)}</p>` : ""}
                    </div>
                  </a>`
                )
                .join("")}
            </div>`
            : ""
        }
      </div>
    </section>

    <!-- 2. Welcome / Intro 3-Column Section (tshirt.lk Parity, 100% CMS-Driven) -->
    <section class="ts-welcome-section section-white">
      <div class="container-page">
        <div class="ts-welcome-trio">
          <div class="ts-welcome-side ts-welcome-side--left">
            ${
              welcome.imageUrl || welcome.primaryImageUrl
                ? `<img class="ts-welcome-side__img" data-cms-path="homeSections.welcomeAbout.imageUrl" data-cms-type="image" data-cms-label="Welcome Left Image" src="${escapeHtml(resolveAssetUrl(welcome.imageUrl || welcome.primaryImageUrl))}" alt="${escapeHtml(welcome.primaryImageAlt || welcome.heading || "")}" loading="lazy" />`
                : ""
            }
          </div>

          <div class="ts-welcome-center">
            <div class="ts-welcome-title-line">
              <span class="ts-welcome-script" data-cms-path="homeSections.welcomeAbout.eyebrow" data-cms-label="Welcome Prefix">${escapeHtml(welcome.eyebrow || "Welcome to")}</span>
              <span class="ts-welcome-brand-wrap">
                <strong class="ts-welcome-brand" data-cms-path="homeSections.welcomeAbout.brandHighlight" data-cms-label="Welcome Brand Name">${escapeHtml(welcome.brandHighlight || cms.siteSettings?.brandName || "Thread & Stitch")}</strong>
                <svg class="ts-welcome-oval" viewBox="0 0 260 66" fill="none" aria-hidden="true">
                  <path d="M22 46C6 32 32 10 132 8C226 6 254 22 246 40C238 56 176 61 118 59C54 57 12 48 28 24" stroke="var(--ts-lime, #B3D236)" stroke-width="4" stroke-linecap="round" />
                </svg>
              </span>
            </div>
            <h2 class="ts-welcome-heading" data-cms-path="homeSections.welcomeAbout.heading" data-cms-label="Welcome Heading">${escapeHtml(welcome.heading || "HIGH QUALITY PROMOTIONAL T-SHIRTS")}</h2>
            ${welcome.subheading ? `<p class="ts-welcome-tagline" data-cms-path="homeSections.welcomeAbout.subheading" data-cms-label="Welcome Tagline">${escapeHtml(welcome.subheading)}</p>` : ""}
            ${welcome.body ? `<p class="ts-welcome-body" data-cms-path="homeSections.welcomeAbout.body" data-cms-label="Welcome Description">${escapeHtml(welcome.body)}</p>` : ""}
            ${
              welcome.ctaLabel
                ? `<div class="ts-welcome-actions">
                    <a href="${escapeHtml(resolveRouteHref(welcome.ctaHref || "/about"))}" class="ts-welcome-cta">
                      <span>${escapeHtml(welcome.ctaLabel)}</span>
                      <span aria-hidden="true">&#8250;</span>
                    </a>
                  </div>`
                : ""
            }
          </div>

          <div class="ts-welcome-side ts-welcome-side--right">
            ${
              welcome.secondaryImageUrl
                ? `<img class="ts-welcome-side__img" data-cms-path="homeSections.welcomeAbout.secondaryImageUrl" data-cms-type="image" data-cms-label="Welcome Right Image" src="${escapeHtml(resolveAssetUrl(welcome.secondaryImageUrl))}" alt="${escapeHtml(welcome.secondaryImageAlt || welcome.heading || "")}" loading="lazy" />`
                : ""
            }
          </div>
        </div>
      </div>
    </section>

    <!-- 3. Latest Featured Products / Categories Lime-Green Carousel (tshirt.lk Parity, 100% Admin-Managed) -->
    <section class="ts-lime-carousel-section" aria-label="${escapeHtml(catHead.heading || "Latest Featured Products")}">
      <div class="container-page">
        <div class="ts-lime-carousel-head">
          <h2 data-cms-path="homeSections.categoriesHeading.heading" data-cms-label="Featured Carousel Heading">${escapeHtml(catHead.heading || "LATEST FEATURED PRODUCTS")}</h2>
          ${catHead.subtitle ? `<p data-cms-path="homeSections.categoriesHeading.subtitle" data-cms-label="Featured Carousel Subtitle">${escapeHtml(catHead.subtitle)}</p>` : ""}
        </div>

        <div class="ts-lime-carousel-wrap">
          <button type="button" class="ts-lime-arrow ts-lime-arrow--prev" id="ts-cat-prev" aria-label="Previous items">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
          </button>

          <div class="ts-lime-track" id="ts-cat-track">
            ${categories
              .map(
                (cat) => `
                <a href="${escapeHtml(resolveRouteHref(`/shop/${cat.slug}`))}" class="ts-lime-card">
                  <div class="ts-lime-card__box">
                    ${
                      cat.imageUrl
                        ? `<img src="${escapeHtml(resolveAssetUrl(cat.imageUrl))}" alt="${escapeHtml(cat.imageAlt || cat.name)}" loading="lazy" />`
                        : ""
                    }
                  </div>
                  <span class="ts-lime-card__title">${escapeHtml(cat.name)}</span>
                </a>`
              )
              .join("")}
          </div>

          <button type="button" class="ts-lime-arrow ts-lime-arrow--next" id="ts-cat-next" aria-label="Next items">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
          </button>
        </div>

        ${
          categories.length > 1
            ? `<div class="ts-lime-dots" id="ts-cat-dots" role="tablist" aria-label="Featured categories">
                ${categories
                  .slice(0, Math.min(categories.length, 6))
                  .map(
                    (cat, idx) =>
                      `<button type="button" class="ts-lime-dot ${idx === 0 ? "is-active" : ""}" data-cat-dot="${idx}" aria-label="Slide ${idx + 1}: ${escapeHtml(cat.name)}"></button>`
                  )
                  .join("")}
              </div>`
            : ""
        }
      </div>
    </section>

    <!-- 4. 3-Column Light Trust Pillars (tshirt.lk Parity, 100% Admin-Managed) -->
    <section class="ts-trust-strip section-white" aria-label="Service Guarantees">
      <div class="container-page">
        <div class="ts-trust-grid">
          ${(pillars.items || [])
            .map(
              (item, idx) => `
              <div class="ts-trust-card ${idx % 2 === 1 ? "ts-trust-card--white" : ""}">
                <div class="ts-trust-card__icon">${renderPillarIcon(item.icon)}</div>
                <div class="ts-trust-card__body">
                  <h3 data-cms-path="homeSections.trustPillars.items.${idx}.title" data-cms-label="Trust Pillar ${idx + 1} Title">${escapeHtml(item.title)}</h3>
                  <p data-cms-path="homeSections.trustPillars.items.${idx}.description" data-cms-label="Trust Pillar ${idx + 1} Description">${escapeHtml(item.description)}</p>
                </div>
              </div>`
            )
            .join("")}
        </div>
      </div>
    </section>

    <!-- 5. "We do what you Need?" + Video / Workshop Showcase Split (tshirt.lk Parity) -->
    <section class="ts-need-video-section section-white">
      <div class="container-page">
        <div class="ts-need-video-grid">
          <div class="ts-need-copy">
            ${midCta.eyebrow ? `<p class="ts-need-eyebrow" data-cms-path="homeSections.midPageCtaBanner.eyebrow" data-cms-label="Mid-Page Eyebrow">${escapeHtml(midCta.eyebrow)}</p>` : ""}
            <h2 class="ts-need-heading" data-cms-path="homeSections.midPageCtaBanner.heading" data-cms-label="Mid-Page Heading">${formatHighlightHeading(midCta.heading || "We do what you Need?")}</h2>
            ${midCta.body ? `<p class="ts-need-body" data-cms-path="homeSections.midPageCtaBanner.body" data-cms-label="Mid-Page Body">${escapeHtml(midCta.body)}</p>` : ""}
            ${
              midCta.ctaLabel
                ? `<div class="ts-need-actions">
                    <a href="${escapeHtml(resolveRouteHref(midCta.ctaHref || "/custom-orders"))}" class="ts-welcome-cta">
                      <span>${escapeHtml(midCta.ctaLabel)}</span>
                      <span aria-hidden="true">&#8250;</span>
                    </a>
                  </div>`
                : ""
            }
          </div>

          <div class="ts-need-media">
            ${(() => {
              const embedUrl = toYouTubeEmbedUrl(midCta.videoUrl);
              if (embedUrl) {
                return `<div class="ts-need-video-frame"><iframe src="${escapeHtml(embedUrl)}" title="${escapeHtml(midCta.heading || "Workshop Video")}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
              }
              if (midCta.backgroundImageUrl) {
                return `<img class="ts-need-img" data-cms-path="homeSections.midPageCtaBanner.backgroundImageUrl" data-cms-type="image" data-cms-label="Mid-Page Right Image" src="${escapeHtml(resolveAssetUrl(midCta.backgroundImageUrl))}" alt="${escapeHtml(midCta.backgroundImageAlt || midCta.heading || "")}" loading="lazy" />`;
              }
              return "";
            })()}
          </div>
        </div>
      </div>
    </section>

    <!-- 6. Corporate T-Shirts & Sublimation T-Shirts Dual Showcase (Matching Existing Design) -->
    <section class="section-pad section-ice" aria-label="Corporate and Sublimation T-Shirts">
      <div class="container-page">
        <div class="ts-split-2" style="gap:24px;">
          <!-- Corporate T-Shirts Card -->
          <div class="ts-card" style="padding:0;overflow:hidden;display:flex;flex-direction:column;border-top:4px solid var(--bb-cobalt);">
            <div style="aspect-ratio:16/9;background:var(--bb-ice);overflow:hidden;">
              <img
                src="${escapeHtml(resolveAssetUrl(corpSpotlight.corpImageUrl || "/images/tshirt-lk/polo-midnight-navy.jpg"))}"
                alt="${escapeHtml(corpSpotlight.corpHeading)}"
                data-cms-path="homeSections.corporateSpotlight.corpImageUrl"
                data-cms-type="image"
                data-cms-label="Corporate T-Shirts Feature Photo"
                style="width:100%;height:100%;object-fit:cover;"
                loading="lazy"
              />
            </div>
            <div style="padding:22px;display:flex;flex-direction:column;gap:10px;flex:1;">
              <span class="bb-eyebrow-light" data-cms-path="homeSections.corporateSpotlight.corpEyebrow" data-cms-label="Corporate Small Label">${escapeHtml(corpSpotlight.corpEyebrow)}</span>
              <h2 class="heading-h2" style="margin:0;" data-cms-path="homeSections.corporateSpotlight.corpHeading" data-cms-label="Corporate T-Shirts Heading">${escapeHtml(corpSpotlight.corpHeading)}</h2>
              <p class="text-secondary" style="margin:0;line-height:1.65;" data-cms-path="homeSections.corporateSpotlight.corpBody" data-cms-label="Corporate T-Shirts Description">${escapeHtml(corpSpotlight.corpBody)}</p>
              <div style="margin-top:auto;padding-top:10px;display:flex;flex-wrap:wrap;gap:10px;">
                <a href="${escapeHtml(resolveRouteHref(corpSpotlight.corpCtaHref || "/shop/polo-shirts"))}" class="btn btn-primary btn-sm">${escapeHtml(corpSpotlight.corpCtaLabel || "Explore Corporate Tees")}</a>
                <a href="${escapeHtml(resolveRouteHref("/custom-orders"))}" class="btn btn-outline-navy btn-sm">Request Corporate Quote</a>
              </div>
            </div>
          </div>

          <!-- Sublimation T-Shirts Card -->
          <div class="ts-card" style="padding:0;overflow:hidden;display:flex;flex-direction:column;border-top:4px solid var(--ts-lime, #B3D236);">
            <div style="aspect-ratio:16/9;background:var(--bb-ice);overflow:hidden;">
              <img
                src="${escapeHtml(resolveAssetUrl(corpSpotlight.subImageUrl || "/images/tshirt-lk/cat-jersey.jpg"))}"
                alt="${escapeHtml(corpSpotlight.subHeading)}"
                data-cms-path="homeSections.corporateSpotlight.subImageUrl"
                data-cms-type="image"
                data-cms-label="Sublimation T-Shirts Feature Photo"
                style="width:100%;height:100%;object-fit:cover;"
                loading="lazy"
              />
            </div>
            <div style="padding:22px;display:flex;flex-direction:column;gap:10px;flex:1;">
              <span class="bb-eyebrow-light" data-cms-path="homeSections.corporateSpotlight.subEyebrow" data-cms-label="Sublimation Small Label">${escapeHtml(corpSpotlight.subEyebrow)}</span>
              <h2 class="heading-h2" style="margin:0;" data-cms-path="homeSections.corporateSpotlight.subHeading" data-cms-label="Sublimation T-Shirts Heading">${escapeHtml(corpSpotlight.subHeading)}</h2>
              <p class="text-secondary" style="margin:0;line-height:1.65;" data-cms-path="homeSections.corporateSpotlight.subBody" data-cms-label="Sublimation T-Shirts Description">${escapeHtml(corpSpotlight.subBody)}</p>
              <div style="margin-top:auto;padding-top:10px;display:flex;flex-wrap:wrap;gap:10px;">
                <a href="${escapeHtml(resolveRouteHref(corpSpotlight.subCtaHref || "/shop/sportswear"))}" class="btn btn-primary btn-sm">${escapeHtml(corpSpotlight.subCtaLabel || "Explore Sublimation Jerseys")}</a>
                <a href="${escapeHtml(resolveRouteHref("/custom-orders?category=sportswear"))}" class="btn btn-outline-navy btn-sm">Team / Club Quote</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 7. Featured T-Shirts & Live Colour Variations Grid -->
    ${
      displayProducts.length > 0
        ? `
        <section class="section-pad section-white" aria-label="Featured T-Shirts">
          <div class="container-page">
            <div class="section-header-row" style="margin-bottom:24px;">
              <div>
                <span class="bb-eyebrow-light" data-cms-path="homeSections.featuredProducts.eyebrow" data-cms-label="Featured Products Small Label">${escapeHtml(featHead.eyebrow || "Ready for Custom Logo Branding")}</span>
                <h2 class="heading-h2" style="margin-top:4px;" data-cms-path="homeSections.featuredProducts.heading" data-cms-label="Featured Products Heading">${escapeHtml(featHead.heading || "Corporate, Promotional & Sublimation T-Shirts")}</h2>
              </div>
              <a href="${escapeHtml(resolveRouteHref(featHead.ctaHref || "/shop"))}" class="btn btn-outline-navy btn-sm">${escapeHtml(featHead.ctaLabel || "Browse All Products")} →</a>
            </div>
            <div class="ts-product-grid" id="home-featured-grid">
              ${displayProducts.map((p) => renderProductCard(p, cms)).join("")}
            </div>
          </div>
        </section>`
        : ""
    }

    <!-- 8. "Our Works" Portfolio Showcase (Auto-synced with Portfolio Gallery!) -->
    ${
      galleryWorks.length > 0
        ? `
        <section class="section-pad section-ice" aria-label="Our Works">
          <div class="container-page">
            <div class="section-header-row" style="margin-bottom:24px;">
              <div>
                <span class="bb-eyebrow-light">Custom Logo Decorating &amp; Uniforms</span>
                <h2 class="heading-h2" style="margin-top:4px;">Our Recent Corporate &amp; Team Works</h2>
              </div>
              <a href="${escapeHtml(resolveRouteHref("/gallery"))}" class="btn btn-outline-navy btn-sm">View All Works →</a>
            </div>
            <div class="ts-gallery-grid">
              ${galleryWorks
                .slice(0, 4)
                .map(
                  (item) => `
                  <a href="${escapeHtml(resolveRouteHref("/gallery"))}" class="ts-gallery-card" style="text-decoration:none;text-align:left;">
                    <img src="${escapeHtml(resolveAssetUrl(item.imageUrl))}" alt="${escapeHtml(item.alt || item.title)}" loading="lazy" />
                    <div class="ts-gallery-card__body">
                      <span class="bb-eyebrow-light" style="font-size:0.7rem;">${escapeHtml(item.category || "")}</span>
                      <h3 class="heading-h3" style="font-size:0.98rem;margin:4px 0;">${escapeHtml(item.title)}</h3>
                      <div class="text-secondary" style="font-size:0.8rem;">${escapeHtml(item.printMethod || "")}</div>
                    </div>
                  </a>`
                )
                .join("")}
            </div>
          </div>
        </section>`
        : ""
    }

    <!-- 9. Client Reviews & Fast Quote CTA Banner -->
    ${
      testimonials.length > 0
        ? `
        <section class="section-pad section-white" aria-label="Customer Reviews">
          <div class="container-page">
            <div class="section-header section-header--center">
              <span class="bb-eyebrow-light" data-cms-path="homeSections.testimonials.eyebrow" data-cms-label="Reviews Small Label">${escapeHtml(testHead.eyebrow || "Trusted by Schools, Clubs & Companies")}</span>
              <h2 class="heading-h2" style="margin-top:6px;" data-cms-path="homeSections.testimonials.heading" data-cms-label="Reviews Heading">${escapeHtml(testHead.heading || "Feedback From Happy Clients")}</h2>
            </div>
            <div class="ts-cat-grid">
              ${testimonials
                .slice(0, 3)
                .map(
                  (t) => `
                  <div class="ts-card" style="display:flex;flex-direction:column;gap:10px;">
                    <div style="color:#F59E0B;display:flex;gap:2px;">${renderStars(t.rating)}</div>
                    <strong style="font-family:var(--font-display);font-size:0.98rem;">${escapeHtml(t.headline || "")}</strong>
                    <p class="text-secondary" style="margin:0;font-size:0.875rem;line-height:1.6;">"${escapeHtml(t.quote || "")}"</p>
                    <div style="margin-top:auto;padding-top:10px;border-top:1px solid var(--border-subtle);font-size:0.8rem;">
                      <strong>${escapeHtml(t.authorName)}</strong> · <span class="text-muted">${escapeHtml(t.company || t.location || "")}</span>
                    </div>
                  </div>`
                )
                .join("")}
            </div>
          </div>
        </section>`
        : ""
    }
  `;

  bindProductCardEvents(document.getElementById("home-featured-grid"), cms);

  // Bind Hero Carousel controls (horizontal 500ms slide + 5000ms autoplay + pause on hover)
  if (slides.length > 1) {
    let currentIdx = 0;
    const heroEl = document.querySelector(".ts-hero-desktop");
    const trackEl = document.getElementById("ts-hero-track");
    const slideEls = Array.from(document.querySelectorAll(".ts-hero-slide"));
    const dotEls = Array.from(document.querySelectorAll("[data-hero-dot]"));

    const goTo = (nextIdx) => {
      currentIdx = (nextIdx + slides.length) % slides.length;
      if (trackEl) {
        trackEl.style.transform = `translateX(-${currentIdx * 100}%)`;
      }
      slideEls.forEach((el, i) => {
        el.classList.remove("is-active");
        if (i === currentIdx) {
          void el.offsetWidth;
          el.classList.add("is-active");
        }
      });
      dotEls.forEach((el, i) => el.classList.toggle("is-active", i === currentIdx));
    };

    let autoplayTimer = null;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const startAutoplay = () => {
      if (reduceMotion) return;
      clearInterval(autoplayTimer);
      autoplayTimer = setInterval(() => goTo(currentIdx + 1), 5000);
    };
    const stopAutoplay = () => clearInterval(autoplayTimer);

    document.getElementById("ts-hero-prev")?.addEventListener("click", () => {
      goTo(currentIdx - 1);
      startAutoplay();
    });
    document.getElementById("ts-hero-next")?.addEventListener("click", () => {
      goTo(currentIdx + 1);
      startAutoplay();
    });
    dotEls.forEach((btn) => {
      btn.addEventListener("click", () => {
        goTo(Number(btn.getAttribute("data-hero-dot")));
        startAutoplay();
      });
    });

    heroEl?.addEventListener("mouseenter", stopAutoplay);
    heroEl?.addEventListener("mouseleave", startAutoplay);
    startAutoplay();
  }

  // Bind Lime-Green Featured Categories Carousel
  const catTrack = document.getElementById("ts-cat-track");
  if (catTrack) {
    const catDots = Array.from(document.querySelectorAll("[data-cat-dot]"));
    const scrollByCard = (dir) => {
      const card = catTrack.querySelector(".ts-lime-card");
      const step = card ? card.getBoundingClientRect().width + 18 : 260;
      const maxScroll = catTrack.scrollWidth - catTrack.clientWidth;
      if (dir > 0 && catTrack.scrollLeft >= maxScroll - 8) {
        catTrack.scrollTo({ left: 0, behavior: "smooth" });
      } else if (dir < 0 && catTrack.scrollLeft <= 8) {
        catTrack.scrollTo({ left: maxScroll, behavior: "smooth" });
      } else {
        catTrack.scrollBy({ left: dir * step, behavior: "smooth" });
      }
    };
    document.getElementById("ts-cat-prev")?.addEventListener("click", () => scrollByCard(-1));
    document.getElementById("ts-cat-next")?.addEventListener("click", () => scrollByCard(1));
    catDots.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-cat-dot")) || 0;
        const card = catTrack.querySelector(".ts-lime-card");
        const step = card ? card.getBoundingClientRect().width + 18 : 260;
        catTrack.scrollTo({ left: idx * step, behavior: "smooth" });
      });
    });
    catTrack.addEventListener("scroll", () => {
      const card = catTrack.querySelector(".ts-lime-card");
      const step = card ? card.getBoundingClientRect().width + 18 : 260;
      const active = Math.round(catTrack.scrollLeft / step) % Math.max(1, catDots.length);
      catDots.forEach((d, i) => d.classList.toggle("is-active", i === active));
    }, { passive: true });
  }

  // Bind FAQ accordions
  document.querySelectorAll("#home-faq-list .ts-faq-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".ts-faq-item");
      const isOpen = item?.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  });
}

initHomePage().catch((err) => {
  console.error("[HomePage]", err);
});
