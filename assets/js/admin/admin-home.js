/**
 * Thread & Stitch Admin — #home Tab (Hero Slides, Mobile Promo Cards, Welcome, Pillars, Banners)
 */

import { makeId } from "../format.js";
import { escapeHtml } from "../store.js";

function moveItem(arr, idx, dir) {
  const next = idx + dir;
  if (next < 0 || next >= arr.length) return;
  const [item] = arr.splice(idx, 1);
  arr.splice(next, 0, item);
}

export async function renderAdminHome(container, ctx) {
  const heroSlides = structuredClone(ctx.cms?.heroSlides || []);
  const mobilePromoCards = structuredClone(ctx.cms?.mobilePromoCards || []);
  const homeSections = structuredClone(ctx.cms?.homeSections || {});
  homeSections.welcomeAbout = homeSections.welcomeAbout || {};
  homeSections.categoriesHeading = homeSections.categoriesHeading || {};
  homeSections.featuredProducts = homeSections.featuredProducts || {};
  homeSections.trustPillars = homeSections.trustPillars || { items: [] };
  homeSections.trustPillars.items = Array.isArray(homeSections.trustPillars.items)
    ? homeSections.trustPillars.items
    : [];
  homeSections.midPageCtaBanner = homeSections.midPageCtaBanner || {};
  homeSections.valueCustomers = homeSections.valueCustomers || {};
  homeSections.testimonials = homeSections.testimonials || {};
  homeSections.quoteBanner = homeSections.quoteBanner || {};

  function syncFromDom() {
    container.querySelectorAll("[data-slide-idx]").forEach((card) => {
      const i = Number(card.getAttribute("data-slide-idx"));
      const s = heroSlides[i];
      if (!s) return;
      s.eyebrow = card.querySelector("[data-f='eyebrow']")?.value?.trim() || "";
      s.title = card.querySelector("[data-f='title']")?.value?.trim() || "";
      s.subtitle = card.querySelector("[data-f='subtitle']")?.value?.trim() || "";
      s.ctaLabel = card.querySelector("[data-f='ctaLabel']")?.value?.trim() || "";
      s.ctaHref = card.querySelector("[data-f='ctaHref']")?.value?.trim() || "/shop";
      s.secondaryCtaLabel = card.querySelector("[data-f='secondaryCtaLabel']")?.value?.trim() || "";
      s.secondaryCtaHref = card.querySelector("[data-f='secondaryCtaHref']")?.value?.trim() || "";
      s.imageUrl = card.querySelector(`#hero-img-${i}`)?.value?.trim() || "";
      s.imageAlt = card.querySelector("[data-f='imageAlt']")?.value?.trim() || "";
    });

    container.querySelectorAll("[data-mcard-idx]").forEach((card) => {
      const i = Number(card.getAttribute("data-mcard-idx"));
      const m = mobilePromoCards[i];
      if (!m) return;
      m.title = card.querySelector("[data-f='title']")?.value?.trim() || "";
      m.subtitle = card.querySelector("[data-f='subtitle']")?.value?.trim() || "";
      m.ctaLabel = card.querySelector("[data-f='ctaLabel']")?.value?.trim() || "";
      m.ctaHref = card.querySelector("[data-f='ctaHref']")?.value?.trim() || "/shop";
      m.imageUrl = card.querySelector(`#mcard-img-${i}`)?.value?.trim() || "";
      m.imageAlt = card.querySelector("[data-f='imageAlt']")?.value?.trim() || "";
    });

    const v = (id) => container.querySelector(`#${id}`)?.value?.trim() || "";
    homeSections.welcomeAbout = {
      ...homeSections.welcomeAbout,
      eyebrow: v("hs-wel-eyebrow"),
      brandHighlight: v("hs-wel-brandHighlight"),
      heading: v("hs-wel-heading"),
      subheading: v("hs-wel-subheading"),
      body: v("hs-wel-body"),
      ctaLabel: v("hs-wel-ctaLabel"),
      ctaHref: v("hs-wel-ctaHref"),
      imageUrl: v("hs-wel-imageUrl"),
      primaryImageUrl: v("hs-wel-primaryImageUrl"),
      secondaryImageUrl: v("hs-wel-secondaryImageUrl")
    };

    homeSections.categoriesHeading = {
      eyebrow: v("hs-cat-eyebrow"),
      heading: v("hs-cat-heading"),
      subtitle: v("hs-cat-subtitle")
    };

    homeSections.featuredProducts = {
      eyebrow: v("hs-feat-eyebrow"),
      heading: v("hs-feat-heading"),
      subtitle: v("hs-feat-subtitle"),
      ctaLabel: v("hs-feat-ctaLabel"),
      ctaHref: v("hs-feat-ctaHref")
    };

    homeSections.trustPillars.eyebrow = v("hs-pil-eyebrow");
    homeSections.trustPillars.heading = v("hs-pil-heading");
    container.querySelectorAll("[data-pillar-idx]").forEach((card) => {
      const i = Number(card.getAttribute("data-pillar-idx"));
      const p = homeSections.trustPillars.items[i];
      if (!p) return;
      p.title = card.querySelector("[data-f='title']")?.value?.trim() || "";
      p.description = card.querySelector("[data-f='description']")?.value?.trim() || "";
      p.icon = card.querySelector("[data-f='icon']")?.value?.trim() || "award";
    });

    homeSections.midPageCtaBanner = {
      ...homeSections.midPageCtaBanner,
      eyebrow: v("hs-mid-eyebrow"),
      heading: v("hs-mid-heading"),
      body: v("hs-mid-body"),
      ctaLabel: v("hs-mid-ctaLabel"),
      ctaHref: v("hs-mid-ctaHref"),
      secondaryCtaLabel: v("hs-mid-secLabel"),
      secondaryCtaHref: v("hs-mid-secHref"),
      videoUrl: v("hs-mid-videoUrl"),
      backgroundImageUrl: v("hs-mid-bgImg")
    };

    homeSections.valueCustomers = {
      eyebrow: v("hs-cli-eyebrow"),
      heading: v("hs-cli-heading"),
      subheading: v("hs-cli-subheading")
    };

    homeSections.testimonials = {
      eyebrow: v("hs-test-eyebrow"),
      heading: v("hs-test-heading"),
      subheading: v("hs-test-subheading")
    };

    homeSections.quoteBanner = {
      ...homeSections.quoteBanner,
      eyebrow: v("hs-qb-eyebrow"),
      heading: v("hs-qb-heading"),
      body: v("hs-qb-body"),
      ctaLabel: v("hs-qb-ctaLabel"),
      ctaHref: v("hs-qb-ctaHref"),
      whatsappCtaLabel: v("hs-qb-waLabel"),
      whatsappHref: v("hs-qb-waHref"),
      backgroundImageUrl: v("hs-qb-bgImg")
    };
  }

  function render() {
    const w = homeSections.welcomeAbout;
    const ch = homeSections.categoriesHeading;
    const fp = homeSections.featuredProducts;
    const tp = homeSections.trustPillars;
    const mid = homeSections.midPageCtaBanner;
    const vc = homeSections.valueCustomers;
    const ts = homeSections.testimonials;
    const qb = homeSections.quoteBanner;

    container.innerHTML = `
      <!-- Hero Slides -->
      <div class="admin-panel">
        <div class="admin-panel__head">
          <h2>Desktop Hero Slider (${heroSlides.length} Slides)</h2>
          <div style="display:flex;gap:8px;">
            <button type="button" id="home-add-slide" class="btn btn-outline-navy btn-sm">+ Add Slide</button>
            <button type="button" id="home-save-top" class="btn btn-primary btn-sm">Save Home Page</button>
          </div>
        </div>
        ${heroSlides
          .map(
            (s, i) => `
            <div class="admin-item-card" data-slide-idx="${i}">
              <div class="admin-item-card__bar">
                <strong>Slide ${i + 1}: ${escapeHtml(s.title || "Untitled")}</strong>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="btn btn-subtle btn-sm" data-slide-up="${i}">↑</button>
                  <button type="button" class="btn btn-subtle btn-sm" data-slide-down="${i}">↓</button>
                  <button type="button" class="btn btn-danger btn-sm" data-slide-del="${i}">Delete</button>
                </div>
              </div>
              <div class="admin-grid-2">
                <div class="ts-field"><label class="ts-label">Eyebrow</label><input class="ts-input" data-f="eyebrow" value="${escapeHtml(s.eyebrow || "")}" /></div>
                <div class="ts-field"><label class="ts-label">Headline</label><input class="ts-input" data-f="title" value="${escapeHtml(s.title || "")}" /></div>
                <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label">Subtitle</label><textarea class="ts-textarea" style="min-height:70px;" data-f="subtitle">${escapeHtml(s.subtitle || "")}</textarea></div>
                <div class="ts-field"><label class="ts-label">Primary CTA Label</label><input class="ts-input" data-f="ctaLabel" value="${escapeHtml(s.ctaLabel || "")}" /></div>
                <div class="ts-field"><label class="ts-label">Primary CTA Href</label><input class="ts-input font-mono" data-f="ctaHref" value="${escapeHtml(s.ctaHref || "")}" /></div>
                <div class="ts-field"><label class="ts-label">Secondary CTA Label</label><input class="ts-input" data-f="secondaryCtaLabel" value="${escapeHtml(s.secondaryCtaLabel || "")}" /></div>
                <div class="ts-field"><label class="ts-label">Secondary CTA Href</label><input class="ts-input font-mono" data-f="secondaryCtaHref" value="${escapeHtml(s.secondaryCtaHref || "")}" /></div>
                ${ctx.renderMediaPickerField({ id: `hero-img-${i}`, label: "Slide Background Image", value: s.imageUrl || "" })}
                <div class="ts-field"><label class="ts-label">Image Alt Text</label><input class="ts-input" data-f="imageAlt" value="${escapeHtml(s.imageAlt || "")}" /></div>
              </div>
            </div>`
          )
          .join("")}
      </div>

      <!-- Mobile Promo Cards -->
      <div class="admin-panel">
        <div class="admin-panel__head">
          <h2>Mobile Hero Promo Cards (${mobilePromoCards.length})</h2>
          <button type="button" id="home-add-mcard" class="btn btn-outline-navy btn-sm">+ Add Promo Card</button>
        </div>
        ${mobilePromoCards
          .map(
            (m, i) => `
            <div class="admin-item-card" data-mcard-idx="${i}">
              <div class="admin-item-card__bar">
                <strong>Card ${i + 1}: ${escapeHtml(m.title || "")}</strong>
                <button type="button" class="btn btn-danger btn-sm" data-mcard-del="${i}">Delete</button>
              </div>
              <div class="admin-grid-2">
                <div class="ts-field"><label class="ts-label">Title</label><input class="ts-input" data-f="title" value="${escapeHtml(m.title || "")}" /></div>
                <div class="ts-field"><label class="ts-label">Subtitle</label><input class="ts-input" data-f="subtitle" value="${escapeHtml(m.subtitle || "")}" /></div>
                <div class="ts-field"><label class="ts-label">CTA Label</label><input class="ts-input" data-f="ctaLabel" value="${escapeHtml(m.ctaLabel || "")}" /></div>
                <div class="ts-field"><label class="ts-label">CTA Href</label><input class="ts-input font-mono" data-f="ctaHref" value="${escapeHtml(m.ctaHref || "")}" /></div>
                ${ctx.renderMediaPickerField({ id: `mcard-img-${i}`, label: "Card Image", value: m.imageUrl || "" })}
                <div class="ts-field"><label class="ts-label">Image Alt</label><input class="ts-input" data-f="imageAlt" value="${escapeHtml(m.imageAlt || "")}" /></div>
              </div>
            </div>`
          )
          .join("")}
      </div>

      <!-- Welcome / Intro 3-Column Section -->
      <div class="admin-panel">
        <div class="admin-panel__head"><h2>Welcome Section (Below Hero — Left &amp; Right Images)</h2></div>
        <div class="admin-grid-2">
          <div class="ts-field"><label class="ts-label" for="hs-wel-eyebrow">Script Prefix (e.g. Welcome to)</label><input class="ts-input" id="hs-wel-eyebrow" value="${escapeHtml(w.eyebrow || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-wel-brandHighlight">Circled Brand Name (e.g. Thread &amp; Stitch)</label><input class="ts-input" id="hs-wel-brandHighlight" value="${escapeHtml(w.brandHighlight || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-wel-heading">Bold Uppercase Heading</label><input class="ts-input" id="hs-wel-heading" value="${escapeHtml(w.heading || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-wel-subheading">Tagline (e.g. Let's work together!!!)</label><input class="ts-input" id="hs-wel-subheading" value="${escapeHtml(w.subheading || "")}" /></div>
          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="hs-wel-body">Body Story</label><textarea class="ts-textarea" id="hs-wel-body">${escapeHtml(w.body || "")}</textarea></div>
          <div class="ts-field"><label class="ts-label" for="hs-wel-ctaLabel">CTA Button Label (e.g. View More)</label><input class="ts-input" id="hs-wel-ctaLabel" value="${escapeHtml(w.ctaLabel || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-wel-ctaHref">CTA Link</label><input class="ts-input font-mono" id="hs-wel-ctaHref" value="${escapeHtml(w.ctaHref || "")}" /></div>
          ${ctx.renderMediaPickerField({ id: "hs-wel-imageUrl", label: "Left Side Image (Upload / Pick / Clear)", value: w.imageUrl || "" })}
          ${ctx.renderMediaPickerField({ id: "hs-wel-secondaryImageUrl", label: "Right Side Image (Upload / Pick / Clear)", value: w.secondaryImageUrl || "" })}
          ${ctx.renderMediaPickerField({ id: "hs-wel-primaryImageUrl", label: "Fallback Left Image", value: w.primaryImageUrl || "" })}
        </div>
      </div>

      <!-- Section Headings -->
      <div class="admin-panel">
        <div class="admin-panel__head"><h2>Catalog, Featured, Clients &amp; Reviews Headings</h2></div>
        <div class="admin-grid-3">
          <div class="ts-field"><label class="ts-label" for="hs-cat-eyebrow">Categories Eyebrow</label><input class="ts-input" id="hs-cat-eyebrow" value="${escapeHtml(ch.eyebrow || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-cat-heading">Categories Heading</label><input class="ts-input" id="hs-cat-heading" value="${escapeHtml(ch.heading || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-cat-subtitle">Categories Subtitle</label><input class="ts-input" id="hs-cat-subtitle" value="${escapeHtml(ch.subtitle || "")}" /></div>

          <div class="ts-field"><label class="ts-label" for="hs-feat-eyebrow">Featured Eyebrow</label><input class="ts-input" id="hs-feat-eyebrow" value="${escapeHtml(fp.eyebrow || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-feat-heading">Featured Heading</label><input class="ts-input" id="hs-feat-heading" value="${escapeHtml(fp.heading || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-feat-subtitle">Featured Subtitle</label><input class="ts-input" id="hs-feat-subtitle" value="${escapeHtml(fp.subtitle || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-feat-ctaLabel">Featured CTA Label</label><input class="ts-input" id="hs-feat-ctaLabel" value="${escapeHtml(fp.ctaLabel || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-feat-ctaHref">Featured CTA Href</label><input class="ts-input font-mono" id="hs-feat-ctaHref" value="${escapeHtml(fp.ctaHref || "")}" /></div>
          <div></div>

          <div class="ts-field"><label class="ts-label" for="hs-cli-eyebrow">Clients Eyebrow</label><input class="ts-input" id="hs-cli-eyebrow" value="${escapeHtml(vc.eyebrow || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-cli-heading">Clients Heading</label><input class="ts-input" id="hs-cli-heading" value="${escapeHtml(vc.heading || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-cli-subheading">Clients Subheading</label><input class="ts-input" id="hs-cli-subheading" value="${escapeHtml(vc.subheading || "")}" /></div>

          <div class="ts-field"><label class="ts-label" for="hs-test-eyebrow">Reviews Eyebrow</label><input class="ts-input" id="hs-test-eyebrow" value="${escapeHtml(ts.eyebrow || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-test-heading">Reviews Heading</label><input class="ts-input" id="hs-test-heading" value="${escapeHtml(ts.heading || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-test-subheading">Reviews Subheading</label><input class="ts-input" id="hs-test-subheading" value="${escapeHtml(ts.subheading || "")}" /></div>
        </div>
      </div>

      <!-- 3 Trust Pillars -->
      <div class="admin-panel">
        <div class="admin-panel__head">
          <h2>Navy Trust Pillars (${tp.items.length})</h2>
          <button type="button" id="home-add-pillar" class="btn btn-outline-navy btn-sm">+ Add Pillar</button>
        </div>
        <div class="admin-grid-2" style="margin-bottom:14px;">
          <div class="ts-field"><label class="ts-label" for="hs-pil-eyebrow">Section Eyebrow</label><input class="ts-input" id="hs-pil-eyebrow" value="${escapeHtml(tp.eyebrow || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-pil-heading">Section Heading</label><input class="ts-input" id="hs-pil-heading" value="${escapeHtml(tp.heading || "")}" /></div>
        </div>
        ${tp.items
          .map(
            (p, i) => `
            <div class="admin-item-card" data-pillar-idx="${i}">
              <div class="admin-item-card__bar">
                <strong>Pillar ${i + 1}: ${escapeHtml(p.title || "")}</strong>
                <button type="button" class="btn btn-danger btn-sm" data-pillar-del="${i}">Delete</button>
              </div>
              <div class="admin-grid-2">
                <div class="ts-field"><label class="ts-label">Title</label><input class="ts-input" data-f="title" value="${escapeHtml(p.title || "")}" /></div>
                <div class="ts-field">
                  <label class="ts-label">Icon</label>
                  <select class="ts-select" data-f="icon">
                    <option value="truck" ${p.icon === "truck" ? "selected" : ""}>Truck (Delivery)</option>
                    <option value="award" ${p.icon === "award" ? "selected" : ""}>Award (Quality)</option>
                    <option value="phone" ${p.icon === "phone" ? "selected" : ""}>Phone (Support)</option>
                  </select>
                </div>
                <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label">Description</label><textarea class="ts-textarea" style="min-height:68px;" data-f="description">${escapeHtml(p.description || "")}</textarea></div>
              </div>
            </div>`
          )
          .join("")}
      </div>

      <!-- Mid-Page CTA & Bottom Quote Banners -->
      <div class="admin-panel">
        <div class="admin-panel__head"><h2>Mid-Page CTA Banner &amp; Bottom Quote Banner</h2></div>
        <h3 style="margin:0 0 12px;font-size:0.95rem;">Mid-Page Promo CTA</h3>
        <div class="admin-grid-2" style="margin-bottom:22px;">
          <div class="ts-field"><label class="ts-label" for="hs-mid-eyebrow">Eyebrow</label><input class="ts-input" id="hs-mid-eyebrow" value="${escapeHtml(mid.eyebrow || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-mid-heading">Heading</label><input class="ts-input" id="hs-mid-heading" value="${escapeHtml(mid.heading || "")}" /></div>
          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="hs-mid-body">Body</label><textarea class="ts-textarea" style="min-height:68px;" id="hs-mid-body">${escapeHtml(mid.body || "")}</textarea></div>
          <div class="ts-field"><label class="ts-label" for="hs-mid-ctaLabel">Primary CTA Label</label><input class="ts-input" id="hs-mid-ctaLabel" value="${escapeHtml(mid.ctaLabel || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-mid-ctaHref">Primary CTA Href</label><input class="ts-input font-mono" id="hs-mid-ctaHref" value="${escapeHtml(mid.ctaHref || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-mid-secLabel">Secondary CTA Label</label><input class="ts-input" id="hs-mid-secLabel" value="${escapeHtml(mid.secondaryCtaLabel || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-mid-secHref">Secondary CTA Href</label><input class="ts-input font-mono" id="hs-mid-secHref" value="${escapeHtml(mid.secondaryCtaHref || "")}" /></div>
          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="hs-mid-videoUrl">YouTube Video URL (optional — replaces image on right)</label><input class="ts-input font-mono" id="hs-mid-videoUrl" placeholder="https://www.youtube.com/watch?v=..." value="${escapeHtml(mid.videoUrl || "")}" /></div>
          ${ctx.renderMediaPickerField({ id: "hs-mid-bgImg", label: "Right Side Workshop Image (Fallback if no YouTube URL)", value: mid.backgroundImageUrl || "" })}
        </div>

        <h3 style="margin:0 0 12px;font-size:0.95rem;">Bottom Quote Banner</h3>
        <div class="admin-grid-2">
          <div class="ts-field"><label class="ts-label" for="hs-qb-eyebrow">Eyebrow</label><input class="ts-input" id="hs-qb-eyebrow" value="${escapeHtml(qb.eyebrow || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-qb-heading">Heading</label><input class="ts-input" id="hs-qb-heading" value="${escapeHtml(qb.heading || "")}" /></div>
          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="hs-qb-body">Body</label><textarea class="ts-textarea" style="min-height:68px;" id="hs-qb-body">${escapeHtml(qb.body || "")}</textarea></div>
          <div class="ts-field"><label class="ts-label" for="hs-qb-ctaLabel">Quote CTA Label</label><input class="ts-input" id="hs-qb-ctaLabel" value="${escapeHtml(qb.ctaLabel || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-qb-ctaHref">Quote CTA Href</label><input class="ts-input font-mono" id="hs-qb-ctaHref" value="${escapeHtml(qb.ctaHref || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-qb-waLabel">WhatsApp CTA Label</label><input class="ts-input" id="hs-qb-waLabel" value="${escapeHtml(qb.whatsappCtaLabel || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="hs-qb-waHref">WhatsApp URL</label><input class="ts-input font-mono" id="hs-qb-waHref" value="${escapeHtml(qb.whatsappHref || "")}" /></div>
          ${ctx.renderMediaPickerField({ id: "hs-qb-bgImg", label: "Bottom Banner Background Image", value: qb.backgroundImageUrl || "" })}
        </div>

        <div style="display:flex;justify-content:flex-end;margin-top:20px;">
          <button type="button" id="home-save-bottom" class="btn btn-primary btn-lg">Save All Home Sections</button>
        </div>
      </div>
    `;

    ctx.bindMediaPickerButtons(container);

    const doSave = async () => {
      const topBtn = container.querySelector("#home-save-top");
      const botBtn = container.querySelector("#home-save-bottom");
      if (topBtn) { topBtn.disabled = true; topBtn.textContent = "Saving..."; }
      if (botBtn) { botBtn.disabled = true; botBtn.textContent = "Saving..."; }
      syncFromDom();
      try {
        await ctx.saveSection(
          "home",
          { heroSlides, mobilePromoCards, homeSections },
          "Home page builder saved & published!"
        );
      } catch (err) {
        ctx.showToast(err?.message || "Failed to save home sections.", "error", 6000);
      } finally {
        if (topBtn) { topBtn.disabled = false; topBtn.textContent = "Save Home Page"; }
        if (botBtn) { botBtn.disabled = false; botBtn.textContent = "Save All Home Sections"; }
      }
    };

    container.querySelector("#home-save-top")?.addEventListener("click", doSave);
    container.querySelector("#home-save-bottom")?.addEventListener("click", doSave);

    container.querySelector("#home-add-slide")?.addEventListener("click", () => {
      syncFromDom();
      heroSlides.push({
        id: makeId("hero"),
        eyebrow: "New Promotion",
        title: "Custom Apparel Headline",
        subtitle: "Describe your custom printing or uniform offer.",
        ctaLabel: "Explore Now",
        ctaHref: "/shop",
        secondaryCtaLabel: "Get a Quote",
        secondaryCtaHref: "/custom-orders",
        imageUrl: "",
        imageAlt: ""
      });
      render();
    });
    container.querySelectorAll("[data-slide-up]").forEach((b) =>
      b.addEventListener("click", () => {
        syncFromDom();
        moveItem(heroSlides, Number(b.getAttribute("data-slide-up")), -1);
        render();
      })
    );
    container.querySelectorAll("[data-slide-down]").forEach((b) =>
      b.addEventListener("click", () => {
        syncFromDom();
        moveItem(heroSlides, Number(b.getAttribute("data-slide-down")), 1);
        render();
      })
    );
    container.querySelectorAll("[data-slide-del]").forEach((b) =>
      b.addEventListener("click", () => {
        syncFromDom();
        heroSlides.splice(Number(b.getAttribute("data-slide-del")), 1);
        render();
      })
    );

    container.querySelector("#home-add-mcard")?.addEventListener("click", () => {
      syncFromDom();
      mobilePromoCards.push({
        id: makeId("mobile"),
        title: "New Promo Card",
        subtitle: "Short tagline",
        ctaLabel: "Shop Now",
        ctaHref: "/shop",
        imageUrl: "",
        imageAlt: ""
      });
      render();
    });
    container.querySelectorAll("[data-mcard-del]").forEach((b) =>
      b.addEventListener("click", () => {
        syncFromDom();
        mobilePromoCards.splice(Number(b.getAttribute("data-mcard-del")), 1);
        render();
      })
    );

    container.querySelector("#home-add-pillar")?.addEventListener("click", () => {
      syncFromDom();
      homeSections.trustPillars.items.push({
        id: makeId("pillar"),
        title: "New Pillar",
        description: "Explain this trust advantage.",
        icon: "award"
      });
      render();
    });
    container.querySelectorAll("[data-pillar-del]").forEach((b) =>
      b.addEventListener("click", () => {
        syncFromDom();
        homeSections.trustPillars.items.splice(Number(b.getAttribute("data-pillar-del")), 1);
        render();
      })
    );
  }

  render();
}
