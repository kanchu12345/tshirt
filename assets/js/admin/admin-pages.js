/**
 * Thread & Stitch Admin — #pages Tab
 * Full editor for About, Contact, Custom Orders, Get a Quote, FAQ Page,
 * Gallery Portfolio Items (Add/Edit/Delete + image picker), and Size Guide Tables.
 */

import { makeId } from "../format.js";
import { escapeHtml } from "../store.js";

const PAGE_TABS = [
  { id: "about", label: "About Page" },
  { id: "customOrders", label: "Custom Orders" },
  { id: "getAQuote", label: "Get a Quote" },
  { id: "contact", label: "Contact Page" },
  { id: "gallery", label: "Portfolio Gallery" },
  { id: "sizeGuide", label: "Size Guide" },
  { id: "faq", label: "FAQ Page" }
];

export async function renderAdminPages(container, ctx) {
  const pages = structuredClone(ctx.cms?.pages || {});
  pages.about = pages.about || {};
  pages.contact = pages.contact || {};
  pages.customOrders = pages.customOrders || {};
  pages.getAQuote = pages.getAQuote || {};
  pages.faq = pages.faq || {};
  pages.gallery = pages.gallery || { items: [], filterTags: [] };
  pages.sizeGuide = pages.sizeGuide || { tables: [] };

  let activeSub = "about";

  async function persistPages(msg = "Inner pages saved & published!") {
    await ctx.saveSection("pages", pages, msg);
  }

  function syncActiveSubtab() {
    const v = (id) => container.querySelector(`#${id}`)?.value?.trim() || "";

    if (activeSub === "about") {
      const a = pages.about;
      a.eyebrow = v("pg-ab-eyebrow");
      a.heading = v("pg-ab-heading");
      a.subtitle = v("pg-ab-subtitle");
      a.bannerImageUrl = v("pg-ab-banner");
      a.bannerImageAlt = v("pg-ab-bannerAlt");
      a.introTitle = v("pg-ab-introTitle");
      a.introParagraphs = v("pg-ab-paragraphs")
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);
      a.capabilities = Array.from(container.querySelectorAll("[data-cap-idx]")).map((el) => ({
        title: el.querySelector("[data-f='title']")?.value?.trim() || "",
        description: el.querySelector("[data-f='description']")?.value?.trim() || ""
      }));
      a.processSteps = Array.from(container.querySelectorAll("[data-step-idx]")).map((el) => ({
        step: el.querySelector("[data-f='step']")?.value?.trim() || "",
        title: el.querySelector("[data-f='title']")?.value?.trim() || "",
        description: el.querySelector("[data-f='description']")?.value?.trim() || ""
      }));
      a.locationHighlight = {
        title: v("pg-ab-locTitle"),
        address: v("pg-ab-locAddr"),
        hours: v("pg-ab-locHours"),
        ctaLabel: v("pg-ab-locCta"),
        ctaHref: v("pg-ab-locHref")
      };
    } else if (activeSub === "customOrders") {
      const c = pages.customOrders;
      c.eyebrow = v("pg-co-eyebrow");
      c.heading = v("pg-co-heading");
      c.subtitle = v("pg-co-subtitle");
      c.bannerImageUrl = v("pg-co-banner");
      c.introCopy = v("pg-co-intro");
      c.bulkTiersNote = v("pg-co-tiers");
      c.formHeading = v("pg-co-formH");
      c.formSubheading = v("pg-co-formSub");
      c.submitLabel = v("pg-co-submit");
      c.printMethodsSummary = Array.from(container.querySelectorAll("[data-pm-idx]")).map((el, i) => ({
        id: c.printMethodsSummary?.[i]?.id || makeId("pm"),
        name: el.querySelector("[data-f='name']")?.value?.trim() || "",
        moq: el.querySelector("[data-f='moq']")?.value?.trim() || "15 pcs",
        bestFor: el.querySelector("[data-f='bestFor']")?.value?.trim() || "",
        note: el.querySelector("[data-f='note']")?.value?.trim() || ""
      }));
    } else if (activeSub === "getAQuote") {
      const q = pages.getAQuote;
      q.eyebrow = v("pg-gq-eyebrow");
      q.heading = v("pg-gq-heading");
      q.subtitle = v("pg-gq-subtitle");
      q.bannerImageUrl = v("pg-gq-banner");
      q.formHeading = v("pg-gq-formH");
      q.formSubheading = v("pg-gq-formSub");
      q.submitLabel = v("pg-gq-submit");
      q.sidebarHeading = v("pg-gq-sideH");
      q.sidebarBody = v("pg-gq-sideB");
    } else if (activeSub === "contact") {
      const ct = pages.contact;
      ct.eyebrow = v("pg-ct-eyebrow");
      ct.heading = v("pg-ct-heading");
      ct.subtitle = v("pg-ct-subtitle");
      ct.bannerImageUrl = v("pg-ct-banner");
      ct.formHeading = v("pg-ct-formH");
      ct.formSubheading = v("pg-ct-formSub");
      ct.submitLabel = v("pg-ct-submit");
      ct.contactDetailsHeading = v("pg-ct-detH");
      ct.mapDirectionsUrl = v("pg-ct-mapDir");
      ct.mapEmbedQuery = v("pg-ct-mapQ");
    } else if (activeSub === "gallery") {
      const g = pages.gallery;
      g.eyebrow = v("pg-gal-eyebrow");
      g.heading = v("pg-gal-heading");
      g.subtitle = v("pg-gal-subtitle");
      g.bannerImageUrl = v("pg-gal-banner");
      g.filterTags = v("pg-gal-tags")
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
      g.items = Array.from(container.querySelectorAll("[data-gal-idx]")).map((el, i) => ({
        id: g.items?.[i]?.id || makeId("gal"),
        title: el.querySelector("[data-f='title']")?.value?.trim() || "",
        category: el.querySelector("[data-f='category']")?.value?.trim() || "T-Shirts",
        printMethod: el.querySelector("[data-f='printMethod']")?.value?.trim() || "",
        clientType: el.querySelector("[data-f='clientType']")?.value?.trim() || "",
        imageUrl: el.querySelector(`#pg-gal-img-${i}`)?.value?.trim() || "",
        alt: el.querySelector("[data-f='alt']")?.value?.trim() || ""
      }));
    } else if (activeSub === "sizeGuide") {
      const sg = pages.sizeGuide;
      sg.eyebrow = v("pg-sg-eyebrow");
      sg.heading = v("pg-sg-heading");
      sg.subtitle = v("pg-sg-subtitle");
      sg.flatLayTip = v("pg-sg-tip");
      sg.garmentVsBodyNote = v("pg-sg-note");
      sg.exchangeReassurance = v("pg-sg-exch");
      sg.tables = Array.from(container.querySelectorAll("[data-sgt-idx]")).map((el, i) => {
        const existing = sg.tables?.[i] || {};
        const parseRows = (raw) =>
          String(raw || "")
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line) => {
              const [size, chest, length, shoulder] = line.split(",").map((x) => x.trim());
              return {
                size: size || "M",
                chest: Number(chest) || 0,
                length: Number(length) || 0,
                shoulder: Number(shoulder) || 0
              };
            });
        return {
          ...existing,
          id: existing.id || makeId("sg"),
          title: el.querySelector("[data-f='title']")?.value?.trim() || "",
          note: el.querySelector("[data-f='note']")?.value?.trim() || "",
          columns: existing.columns || ["Size", "Chest", "Length", "Shoulder"],
          cm: parseRows(el.querySelector("[data-f='cm']")?.value),
          in: parseRows(el.querySelector("[data-f='in']")?.value)
        };
      });
    } else if (activeSub === "faq") {
      const f = pages.faq;
      f.eyebrow = v("pg-fq-eyebrow");
      f.heading = v("pg-fq-heading");
      f.subtitle = v("pg-fq-subtitle");
      f.bannerImageUrl = v("pg-fq-banner");
      f.filterCategories = v("pg-fq-cats")
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
      f.bottomCtaTitle = v("pg-fq-ctaT");
      f.bottomCtaBody = v("pg-fq-ctaB");
      f.bottomCtaLabel = v("pg-fq-ctaL");
      f.bottomCtaHref = v("pg-fq-ctaH");
    }
  }

  function renderSubBody() {
    if (activeSub === "about") {
      const a = pages.about;
      return `
        <div class="admin-grid-2">
          <div class="ts-field"><label class="ts-label" for="pg-ab-eyebrow">Eyebrow</label><input class="ts-input" id="pg-ab-eyebrow" value="${escapeHtml(a.eyebrow || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="pg-ab-heading">Heading</label><input class="ts-input" id="pg-ab-heading" value="${escapeHtml(a.heading || "")}" /></div>
          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="pg-ab-subtitle">Subtitle</label><input class="ts-input" id="pg-ab-subtitle" value="${escapeHtml(a.subtitle || "")}" /></div>
          ${ctx.renderMediaPickerField({ id: "pg-ab-banner", label: "Hero Banner Image", value: a.bannerImageUrl || "" })}
          <div class="ts-field"><label class="ts-label" for="pg-ab-bannerAlt">Banner Alt</label><input class="ts-input" id="pg-ab-bannerAlt" value="${escapeHtml(a.bannerImageAlt || "")}" /></div>
          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="pg-ab-introTitle">Story Title</label><input class="ts-input" id="pg-ab-introTitle" value="${escapeHtml(a.introTitle || "")}" /></div>
          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="pg-ab-paragraphs">Story Paragraphs (separate with blank line)</label><textarea class="ts-textarea" style="min-height:140px;" id="pg-ab-paragraphs">${escapeHtml((a.introParagraphs || []).join("\n\n"))}</textarea></div>
        </div>

        <h3 style="margin:20px 0 10px;">Capabilities</h3>
        ${(a.capabilities || [])
          .map(
            (cap, i) => `
            <div class="admin-item-card" data-cap-idx="${i}">
              <div class="admin-grid-2">
                <input class="ts-input" data-f="title" value="${escapeHtml(cap.title || "")}" placeholder="Capability Title" />
                <input class="ts-input" data-f="description" value="${escapeHtml(cap.description || "")}" placeholder="Description" />
              </div>
            </div>`
          )
          .join("")}

        <h3 style="margin:20px 0 10px;">4-Step Process</h3>
        ${(a.processSteps || [])
          .map(
            (st, i) => `
            <div class="admin-item-card" data-step-idx="${i}">
              <div class="admin-grid-3">
                <input class="ts-input font-mono" data-f="step" value="${escapeHtml(st.step || "")}" placeholder="01" />
                <input class="ts-input" data-f="title" value="${escapeHtml(st.title || "")}" placeholder="Step Title" />
                <input class="ts-input" data-f="description" value="${escapeHtml(st.description || "")}" placeholder="Step Description" />
              </div>
            </div>`
          )
          .join("")}

        <h3 style="margin:20px 0 10px;">Location Highlight Card</h3>
        <div class="admin-grid-2">
          <div class="ts-field"><label class="ts-label" for="pg-ab-locTitle">Title</label><input class="ts-input" id="pg-ab-locTitle" value="${escapeHtml(a.locationHighlight?.title || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="pg-ab-locAddr">Address</label><input class="ts-input" id="pg-ab-locAddr" value="${escapeHtml(a.locationHighlight?.address || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="pg-ab-locHours">Hours</label><input class="ts-input" id="pg-ab-locHours" value="${escapeHtml(a.locationHighlight?.hours || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="pg-ab-locCta">CTA Label</label><input class="ts-input" id="pg-ab-locCta" value="${escapeHtml(a.locationHighlight?.ctaLabel || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="pg-ab-locHref">CTA Href</label><input class="ts-input font-mono" id="pg-ab-locHref" value="${escapeHtml(a.locationHighlight?.ctaHref || "/contact")}" /></div>
        </div>
      `;
    }

    if (activeSub === "customOrders") {
      const c = pages.customOrders;
      return `
        <div class="admin-grid-2">
          <div class="ts-field"><label class="ts-label" for="pg-co-eyebrow">Eyebrow</label><input class="ts-input" id="pg-co-eyebrow" value="${escapeHtml(c.eyebrow || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="pg-co-heading">Heading</label><input class="ts-input" id="pg-co-heading" value="${escapeHtml(c.heading || "")}" /></div>
          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="pg-co-subtitle">Subtitle</label><input class="ts-input" id="pg-co-subtitle" value="${escapeHtml(c.subtitle || "")}" /></div>
          ${ctx.renderMediaPickerField({ id: "pg-co-banner", label: "Banner Image", value: c.bannerImageUrl || "" })}
          <div class="ts-field"><label class="ts-label" for="pg-co-tiers">Bulk Tiers Note</label><input class="ts-input" id="pg-co-tiers" value="${escapeHtml(c.bulkTiersNote || "")}" /></div>
          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="pg-co-intro">Intro Copy</label><textarea class="ts-textarea" style="min-height:70px;" id="pg-co-intro">${escapeHtml(c.introCopy || "")}</textarea></div>
          <div class="ts-field"><label class="ts-label" for="pg-co-formH">Form Heading</label><input class="ts-input" id="pg-co-formH" value="${escapeHtml(c.formHeading || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="pg-co-submit">Submit Button Label</label><input class="ts-input" id="pg-co-submit" value="${escapeHtml(c.submitLabel || "")}" /></div>
          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="pg-co-formSub">Form Subheading</label><input class="ts-input" id="pg-co-formSub" value="${escapeHtml(c.formSubheading || "")}" /></div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;margin:20px 0 10px;">
          <h3 style="margin:0;">Print Methods Summary (${(c.printMethodsSummary || []).length})</h3>
          <button type="button" id="pg-add-pm" class="btn btn-outline-navy btn-sm">+ Add Print Method</button>
        </div>
        ${(c.printMethodsSummary || [])
          .map(
            (pm, i) => `
            <div class="admin-item-card" data-pm-idx="${i}">
              <div class="admin-item-card__bar">
                <strong>${escapeHtml(pm.name || "Print Method")}</strong>
                <button type="button" class="btn btn-danger btn-sm" data-del-pm="${i}">Delete</button>
              </div>
              <div class="admin-grid-2">
                <input class="ts-input" data-f="name" value="${escapeHtml(pm.name || "")}" placeholder="Method Name" />
                <input class="ts-input font-mono" data-f="moq" value="${escapeHtml(pm.moq || "")}" placeholder="MOQ (e.g. 20 pcs)" />
                <input class="ts-input" data-f="bestFor" value="${escapeHtml(pm.bestFor || "")}" placeholder="Best For" />
                <input class="ts-input" data-f="note" value="${escapeHtml(pm.note || "")}" placeholder="Short Note" />
              </div>
            </div>`
          )
          .join("")}
      `;
    }

    if (activeSub === "getAQuote") {
      const q = pages.getAQuote;
      return `
        <div class="admin-grid-2">
          <div class="ts-field"><label class="ts-label" for="pg-gq-eyebrow">Eyebrow</label><input class="ts-input" id="pg-gq-eyebrow" value="${escapeHtml(q.eyebrow || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="pg-gq-heading">Heading</label><input class="ts-input" id="pg-gq-heading" value="${escapeHtml(q.heading || "")}" /></div>
          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="pg-gq-subtitle">Subtitle</label><input class="ts-input" id="pg-gq-subtitle" value="${escapeHtml(q.subtitle || "")}" /></div>
          ${ctx.renderMediaPickerField({ id: "pg-gq-banner", label: "Banner Image", value: q.bannerImageUrl || "" })}
          <div class="ts-field"><label class="ts-label" for="pg-gq-submit">Submit Label</label><input class="ts-input" id="pg-gq-submit" value="${escapeHtml(q.submitLabel || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="pg-gq-formH">Form Heading</label><input class="ts-input" id="pg-gq-formH" value="${escapeHtml(q.formHeading || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="pg-gq-sideH">Sidebar Heading</label><input class="ts-input" id="pg-gq-sideH" value="${escapeHtml(q.sidebarHeading || "")}" /></div>
          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="pg-gq-formSub">Form Subheading</label><input class="ts-input" id="pg-gq-formSub" value="${escapeHtml(q.formSubheading || "")}" /></div>
          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="pg-gq-sideB">Sidebar Body</label><textarea class="ts-textarea" style="min-height:70px;" id="pg-gq-sideB">${escapeHtml(q.sidebarBody || "")}</textarea></div>
        </div>
      `;
    }

    if (activeSub === "contact") {
      const ct = pages.contact;
      return `
        <div class="admin-grid-2">
          <div class="ts-field"><label class="ts-label" for="pg-ct-eyebrow">Eyebrow</label><input class="ts-input" id="pg-ct-eyebrow" value="${escapeHtml(ct.eyebrow || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="pg-ct-heading">Heading</label><input class="ts-input" id="pg-ct-heading" value="${escapeHtml(ct.heading || "")}" /></div>
          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="pg-ct-subtitle">Subtitle</label><input class="ts-input" id="pg-ct-subtitle" value="${escapeHtml(ct.subtitle || "")}" /></div>
          ${ctx.renderMediaPickerField({ id: "pg-ct-banner", label: "Banner Image", value: ct.bannerImageUrl || "" })}
          <div class="ts-field"><label class="ts-label" for="pg-ct-detH">Workshop Details Heading</label><input class="ts-input" id="pg-ct-detH" value="${escapeHtml(ct.contactDetailsHeading || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="pg-ct-formH">Form Heading</label><input class="ts-input" id="pg-ct-formH" value="${escapeHtml(ct.formHeading || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="pg-ct-submit">Submit Label</label><input class="ts-input" id="pg-ct-submit" value="${escapeHtml(ct.submitLabel || "")}" /></div>
          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="pg-ct-formSub">Form Subheading</label><input class="ts-input" id="pg-ct-formSub" value="${escapeHtml(ct.formSubheading || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="pg-ct-mapDir">Google Maps Directions URL</label><input class="ts-input" id="pg-ct-mapDir" value="${escapeHtml(ct.mapDirectionsUrl || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="pg-ct-mapQ">Map Embed Query</label><input class="ts-input" id="pg-ct-mapQ" value="${escapeHtml(ct.mapEmbedQuery || "")}" /></div>
        </div>
      `;
    }

    if (activeSub === "gallery") {
      const g = pages.gallery;
      return `
        <div class="admin-grid-2">
          <div class="ts-field"><label class="ts-label" for="pg-gal-eyebrow">Eyebrow</label><input class="ts-input" id="pg-gal-eyebrow" value="${escapeHtml(g.eyebrow || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="pg-gal-heading">Heading</label><input class="ts-input" id="pg-gal-heading" value="${escapeHtml(g.heading || "")}" /></div>
          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="pg-gal-subtitle">Subtitle</label><input class="ts-input" id="pg-gal-subtitle" value="${escapeHtml(g.subtitle || "")}" /></div>
          ${ctx.renderMediaPickerField({ id: "pg-gal-banner", label: "Banner Image", value: g.bannerImageUrl || "" })}
          <div class="ts-field"><label class="ts-label" for="pg-gal-tags">Filter Tags (comma-separated)</label><input class="ts-input" id="pg-gal-tags" value="${escapeHtml((g.filterTags || []).join(", "))}" /></div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;margin:20px 0 12px;">
          <h3 style="margin:0;">Portfolio Gallery Items (${(g.items || []).length})</h3>
          <button type="button" id="pg-add-gal-item" class="btn btn-outline-navy btn-sm">+ Add Portfolio Item</button>
        </div>

        ${(g.items || [])
          .map(
            (item, i) => `
            <div class="admin-item-card" data-gal-idx="${i}">
              <div class="admin-item-card__bar">
                <strong>${escapeHtml(item.title || `Item ${i + 1}`)}</strong>
                <button type="button" class="btn btn-danger btn-sm" data-del-gal-item="${i}">Delete Item</button>
              </div>
              <div class="admin-grid-2">
                <div class="ts-field"><label class="ts-label">Title</label><input class="ts-input" data-f="title" value="${escapeHtml(item.title || "")}" /></div>
                <div class="ts-field"><label class="ts-label">Category Tag</label><input class="ts-input" data-f="category" value="${escapeHtml(item.category || "")}" /></div>
                <div class="ts-field"><label class="ts-label">Print Method</label><input class="ts-input" data-f="printMethod" value="${escapeHtml(item.printMethod || "")}" /></div>
                <div class="ts-field"><label class="ts-label">Client Type &amp; Qty</label><input class="ts-input" data-f="clientType" value="${escapeHtml(item.clientType || "")}" /></div>
                ${ctx.renderMediaPickerField({ id: `pg-gal-img-${i}`, label: "Portfolio Photo", value: item.imageUrl || "" })}
                <div class="ts-field"><label class="ts-label">Alt Text</label><input class="ts-input" data-f="alt" value="${escapeHtml(item.alt || "")}" /></div>
              </div>
            </div>`
          )
          .join("")}
      `;
    }

    if (activeSub === "sizeGuide") {
      const sg = pages.sizeGuide;
      const fmtRows = (rows) =>
        (rows || []).map((r) => `${r.size}, ${r.chest}, ${r.length}, ${r.shoulder}`).join("\n");
      return `
        <div class="admin-grid-2">
          <div class="ts-field"><label class="ts-label" for="pg-sg-eyebrow">Eyebrow</label><input class="ts-input" id="pg-sg-eyebrow" value="${escapeHtml(sg.eyebrow || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="pg-sg-heading">Heading</label><input class="ts-input" id="pg-sg-heading" value="${escapeHtml(sg.heading || "")}" /></div>
          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="pg-sg-subtitle">Subtitle</label><input class="ts-input" id="pg-sg-subtitle" value="${escapeHtml(sg.subtitle || "")}" /></div>
          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="pg-sg-tip">Flat-Lay Tip</label><input class="ts-input" id="pg-sg-tip" value="${escapeHtml(sg.flatLayTip || "")}" /></div>
          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="pg-sg-note">Garment vs Body Note</label><input class="ts-input" id="pg-sg-note" value="${escapeHtml(sg.garmentVsBodyNote || "")}" /></div>
          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="pg-sg-exch">Exchange / Size Set Note</label><input class="ts-input" id="pg-sg-exch" value="${escapeHtml(sg.exchangeReassurance || "")}" /></div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;margin:20px 0 10px;">
          <h3 style="margin:0;">Size Tables (${(sg.tables || []).length})</h3>
          <button type="button" id="pg-add-sg-table" class="btn btn-outline-navy btn-sm">+ Add Size Table</button>
        </div>

        ${(sg.tables || [])
          .map(
            (t, i) => `
            <div class="admin-item-card" data-sgt-idx="${i}">
              <div class="admin-item-card__bar">
                <strong>${escapeHtml(t.title || `Table ${i + 1}`)}</strong>
                <button type="button" class="btn btn-danger btn-sm" data-del-sg-table="${i}">Delete Table</button>
              </div>
              <div class="admin-grid-2">
                <div class="ts-field"><label class="ts-label">Table Title</label><input class="ts-input" data-f="title" value="${escapeHtml(t.title || "")}" /></div>
                <div class="ts-field"><label class="ts-label">Fit Note</label><input class="ts-input" data-f="note" value="${escapeHtml(t.note || "")}" /></div>
                <div class="ts-field">
                  <label class="ts-label">CM Rows (Size, Chest, Length, Shoulder)</label>
                  <textarea class="ts-textarea font-mono" style="min-height:130px;font-size:0.82rem;" data-f="cm">${escapeHtml(fmtRows(t.cm))}</textarea>
                </div>
                <div class="ts-field">
                  <label class="ts-label">Inches Rows (Size, Chest, Length, Shoulder)</label>
                  <textarea class="ts-textarea font-mono" style="min-height:130px;font-size:0.82rem;" data-f="in">${escapeHtml(fmtRows(t.in))}</textarea>
                </div>
              </div>
            </div>`
          )
          .join("")}
      `;
    }

    const f = pages.faq;
    return `
      <div class="admin-grid-2">
        <div class="ts-field"><label class="ts-label" for="pg-fq-eyebrow">Eyebrow</label><input class="ts-input" id="pg-fq-eyebrow" value="${escapeHtml(f.eyebrow || "")}" /></div>
        <div class="ts-field"><label class="ts-label" for="pg-fq-heading">Heading</label><input class="ts-input" id="pg-fq-heading" value="${escapeHtml(f.heading || "")}" /></div>
        <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="pg-fq-subtitle">Subtitle</label><input class="ts-input" id="pg-fq-subtitle" value="${escapeHtml(f.subtitle || "")}" /></div>
        ${ctx.renderMediaPickerField({ id: "pg-fq-banner", label: "Banner Image", value: f.bannerImageUrl || "" })}
        <div class="ts-field"><label class="ts-label" for="pg-fq-cats">Filter Categories (comma-separated)</label><input class="ts-input" id="pg-fq-cats" value="${escapeHtml((f.filterCategories || []).join(", "))}" /></div>
        <div class="ts-field"><label class="ts-label" for="pg-fq-ctaT">Bottom CTA Title</label><input class="ts-input" id="pg-fq-ctaT" value="${escapeHtml(f.bottomCtaTitle || "")}" /></div>
        <div class="ts-field"><label class="ts-label" for="pg-fq-ctaL">Bottom CTA Label</label><input class="ts-input" id="pg-fq-ctaL" value="${escapeHtml(f.bottomCtaLabel || "")}" /></div>
        <div class="ts-field"><label class="ts-label" for="pg-fq-ctaH">Bottom CTA Href</label><input class="ts-input font-mono" id="pg-fq-ctaH" value="${escapeHtml(f.bottomCtaHref || "/contact")}" /></div>
        <div class="ts-field"><label class="ts-label" for="pg-fq-ctaB">Bottom CTA Body</label><input class="ts-input" id="pg-fq-ctaB" value="${escapeHtml(f.bottomCtaBody || "")}" /></div>
      </div>
    `;
  }

  function render() {
    container.innerHTML = `
      <div class="admin-subtabs">
        ${PAGE_TABS.map(
          (t) =>
            `<button type="button" class="admin-subtab ${activeSub === t.id ? "is-active" : ""}" data-pg-tab="${t.id}">${escapeHtml(t.label)}</button>`
        ).join("")}
      </div>

      <div class="admin-panel">
        <div class="admin-panel__head">
          <h2>${escapeHtml(PAGE_TABS.find((t) => t.id === activeSub)?.label || "Page Editor")}</h2>
          <button type="button" id="pg-save-btn" class="btn btn-primary btn-sm">Save All Pages</button>
        </div>
        ${renderSubBody()}
        <div style="margin-top:20px;display:flex;justify-content:flex-end;">
          <button type="button" id="pg-save-bottom" class="btn btn-primary btn-lg">Save &amp; Publish Inner Pages</button>
        </div>
      </div>
    `;

    ctx.bindMediaPickerButtons(container);

    container.querySelectorAll("[data-pg-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        syncActiveSubtab();
        activeSub = btn.getAttribute("data-pg-tab");
        render();
      });
    });

    const doSave = async () => {
      syncActiveSubtab();
      try {
        await persistPages("Inner pages saved & published!");
      } catch (err) {
        ctx.showToast(err?.message || "Failed to save pages.", "error");
      }
    };
    container.querySelector("#pg-save-btn")?.addEventListener("click", doSave);
    container.querySelector("#pg-save-bottom")?.addEventListener("click", doSave);

    container.querySelector("#pg-add-pm")?.addEventListener("click", () => {
      syncActiveSubtab();
      pages.customOrders.printMethodsSummary = pages.customOrders.printMethodsSummary || [];
      pages.customOrders.printMethodsSummary.push({
        id: makeId("pm"),
        name: "New Print Method",
        moq: "20 pcs",
        bestFor: "",
        note: ""
      });
      render();
    });
    container.querySelectorAll("[data-del-pm]").forEach((b) =>
      b.addEventListener("click", () => {
        syncActiveSubtab();
        pages.customOrders.printMethodsSummary.splice(Number(b.getAttribute("data-del-pm")), 1);
        render();
      })
    );

    container.querySelector("#pg-add-gal-item")?.addEventListener("click", () => {
      syncActiveSubtab();
      pages.gallery.items = pages.gallery.items || [];
      pages.gallery.items.unshift({
        id: makeId("gal"),
        title: "New Completed Order",
        category: "T-Shirts",
        printMethod: "DTF Printing",
        clientType: "Corporate Team (50 pcs)",
        imageUrl: "",
        alt: ""
      });
      render();
    });
    container.querySelectorAll("[data-del-gal-item]").forEach((b) =>
      b.addEventListener("click", () => {
        syncActiveSubtab();
        pages.gallery.items.splice(Number(b.getAttribute("data-del-gal-item")), 1);
        render();
      })
    );

    container.querySelector("#pg-add-sg-table")?.addEventListener("click", () => {
      syncActiveSubtab();
      pages.sizeGuide.tables = pages.sizeGuide.tables || [];
      pages.sizeGuide.tables.push({
        id: makeId("sg"),
        title: "New Fit Chart",
        note: "",
        columns: ["Size", "Chest", "Length", "Shoulder"],
        cm: [{ size: "M", chest: 104, length: 71, shoulder: 46 }],
        in: [{ size: "M", chest: 41, length: 28, shoulder: 18.1 }]
      });
      render();
    });
    container.querySelectorAll("[data-del-sg-table]").forEach((b) =>
      b.addEventListener("click", () => {
        syncActiveSubtab();
        pages.sizeGuide.tables.splice(Number(b.getAttribute("data-del-sg-table")), 1);
        render();
      })
    );
  }

  render();
}
