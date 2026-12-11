/**
 * Thread & Stitch Admin — #pages Tab (🎨 Edit Website Pages Visually)
 *
 * Combines a Live Interactive Website Preview (click any text or photo directly
 * on the real webpage to edit & auto-save!) with clean, visual list managers
 * for repeating items (Hero Slides, Gallery Photos, Size Chart Rows, Print Methods, About Cards).
 */

import { makeId } from "../format.js";
import { resolveAssetUrl, resolveRouteHref } from "../path-utils.js";
import { escapeHtml } from "../store.js";

const VISUAL_PAGES = [
  { id: "home", label: "🏠 Home Page", previewPath: "/?edit=1&embed=1", fullPath: "/?edit=1" },
  { id: "shop", label: "🛍️ Shop Banner", previewPath: "/shop?edit=1&embed=1", fullPath: "/shop?edit=1" },
  { id: "about", label: "🏢 About Us", previewPath: "/about?edit=1&embed=1", fullPath: "/about?edit=1" },
  {
    id: "customOrders",
    label: "📋 Custom Orders & Quote",
    previewPath: "/custom-orders?edit=1&embed=1",
    fullPath: "/custom-orders?edit=1"
  },
  { id: "gallery", label: "🖼️ Portfolio Gallery", previewPath: "/gallery?edit=1&embed=1", fullPath: "/gallery?edit=1" },
  { id: "sizeGuide", label: "📏 Size Guide", previewPath: "/size-guide?edit=1&embed=1", fullPath: "/size-guide?edit=1" },
  { id: "contact", label: "📞 Contact Us", previewPath: "/contact?edit=1&embed=1", fullPath: "/contact?edit=1" },
  { id: "faq", label: "❓ FAQ Page", previewPath: "/faq?edit=1&embed=1", fullPath: "/faq?edit=1" }
];

function moveItem(arr, idx, dir) {
  const next = idx + dir;
  if (next < 0 || next >= arr.length) return;
  const [item] = arr.splice(idx, 1);
  arr.splice(next, 0, item);
}

export async function renderAdminPages(container, ctx) {
  let heroSlides = structuredClone(ctx.cms?.heroSlides || []);
  let homeSections = structuredClone(ctx.cms?.homeSections || {});
  let mobilePromoCards = structuredClone(ctx.cms?.mobilePromoCards || []);
  const pages = structuredClone(ctx.cms?.pages || {});
  pages.shop = pages.shop || {};
  pages.about = pages.about || { capabilities: [], processSteps: [] };
  pages.customOrders = pages.customOrders || { printMethodsSummary: [] };
  pages.getAQuote = pages.getAQuote || {};
  pages.contact = pages.contact || {};
  pages.faq = pages.faq || {};
  pages.gallery = pages.gallery || { items: [] };
  pages.sizeGuide = pages.sizeGuide || { tables: [] };

  let activePageId = ctx.rawHash === "home" ? "home" : "home";

  function reloadPreviewFrame() {
    const frame = container.querySelector("#admin-live-preview-frame");
    if (frame && frame.contentWindow) {
      frame.contentWindow.location.reload();
    }
  }

  async function saveHomeSlides(msg = "Home slider saved & updated live!") {
    await ctx.saveSection("home", { heroSlides, mobilePromoCards, homeSections }, msg);
    reloadPreviewFrame();
  }

  async function savePagesData(msg = "Saved & updated live!") {
    // Keep customOrders and getAQuote unified automatically
    if (pages.customOrders) {
      pages.getAQuote = {
        ...pages.getAQuote,
        eyebrow: pages.customOrders.eyebrow || pages.getAQuote.eyebrow,
        heading: pages.customOrders.heading || pages.getAQuote.heading,
        subtitle: pages.customOrders.subtitle || pages.getAQuote.subtitle,
        bannerImageUrl: pages.customOrders.bannerImageUrl || pages.getAQuote.bannerImageUrl,
        formHeading: pages.customOrders.formHeading || pages.getAQuote.formHeading,
        formSubheading: pages.customOrders.formSubheading || pages.getAQuote.formSubheading,
        submitLabel: pages.customOrders.submitLabel || pages.getAQuote.submitLabel
      };
    }
    await ctx.saveSection("pages", pages, msg);
    reloadPreviewFrame();
  }

  function syncListSectionFromDom() {
    if (activePageId === "home") {
      container.querySelectorAll("[data-slide-idx]").forEach((card) => {
        const i = Number(card.getAttribute("data-slide-idx"));
        const s = heroSlides[i];
        if (!s) return;
        s.title = card.querySelector("[data-f='title']")?.value?.trim() || "";
        s.subtitle = card.querySelector("[data-f='subtitle']")?.value?.trim() || "";
        s.ctaLabel = card.querySelector("[data-f='ctaLabel']")?.value?.trim() || "Shop Now";
        s.ctaHref = card.querySelector("[data-f='ctaHref']")?.value?.trim() || "/shop";
        s.imageUrl = card.querySelector(`#hero-img-${i}`)?.value?.trim() || "";
      });
    } else if (activePageId === "gallery") {
      const g = pages.gallery;
      g.items = Array.from(container.querySelectorAll("[data-gal-idx]")).map((el, i) => ({
        id: g.items?.[i]?.id || makeId("gal"),
        title: el.querySelector("[data-f='title']")?.value?.trim() || "",
        category: el.querySelector("[data-f='category']")?.value?.trim() || "T-Shirts",
        printMethod: el.querySelector("[data-f='printMethod']")?.value?.trim() || "",
        clientType: el.querySelector("[data-f='clientType']")?.value?.trim() || "",
        imageUrl: el.querySelector(`#pg-gal-img-${i}`)?.value?.trim() || "",
        alt: el.querySelector("[data-f='title']")?.value?.trim() || ""
      }));
      g.filterTags = ["All", ...Array.from(new Set(g.items.map((x) => x.category).filter(Boolean)))];
    } else if (activePageId === "sizeGuide") {
      const sg = pages.sizeGuide;
      sg.tables = Array.from(container.querySelectorAll("[data-sgt-idx]")).map((tableCard, i) => {
        const existing = sg.tables?.[i] || {};
        const cmRows = Array.from(tableCard.querySelectorAll("[data-sg-row]")).map((tr) => {
          const size = tr.querySelector("[data-rf='size']")?.value?.trim() || "M";
          const chest = Number(tr.querySelector("[data-rf='chest']")?.value) || 0;
          const length = Number(tr.querySelector("[data-rf='length']")?.value) || 0;
          const shoulder = Number(tr.querySelector("[data-rf='shoulder']")?.value) || 0;
          return { size, chest, length, shoulder };
        });
        // Auto-calculate Inches from CM (1 inch = 2.54 cm, rounded to 0.5) so admin never enters duplicate numbers!
        const inRows = cmRows.map((r) => ({
          size: r.size,
          chest: Number((r.chest / 2.54).toFixed(1)),
          length: Number((r.length / 2.54).toFixed(1)),
          shoulder: Number((r.shoulder / 2.54).toFixed(1))
        }));
        return {
          ...existing,
          id: existing.id || makeId("sg"),
          title: tableCard.querySelector("[data-f='title']")?.value?.trim() || "Size Chart",
          note: tableCard.querySelector("[data-f='note']")?.value?.trim() || "",
          columns: ["Size", "Chest", "Length", "Shoulder"],
          cm: cmRows,
          in: inRows
        };
      });
    } else if (activePageId === "customOrders") {
      const c = pages.customOrders;
      c.printMethodsSummary = Array.from(container.querySelectorAll("[data-pm-idx]")).map((el, i) => ({
        id: c.printMethodsSummary?.[i]?.id || makeId("pm"),
        name: el.querySelector("[data-f='name']")?.value?.trim() || "",
        moq: el.querySelector("[data-f='moq']")?.value?.trim() || "15 pcs",
        bestFor: el.querySelector("[data-f='bestFor']")?.value?.trim() || "",
        note: el.querySelector("[data-f='note']")?.value?.trim() || ""
      }));
    } else if (activePageId === "about") {
      const a = pages.about;
      a.capabilities = Array.from(container.querySelectorAll("[data-cap-idx]")).map((el) => ({
        title: el.querySelector("[data-f='title']")?.value?.trim() || "",
        description: el.querySelector("[data-f='description']")?.value?.trim() || ""
      }));
    }
  }

  function renderListManagerBelow() {
    if (activePageId === "home") {
      return `
        <div class="admin-panel">
          <div class="admin-panel__head">
            <div>
              <h2 style="margin:0;">🖼️ Home Top Slider Banners (${heroSlides.length} Slides)</h2>
              <p class="text-muted" style="margin:4px 0 0;font-size:0.82rem;">Add, reorder, or remove top rotating banners. (Slide 1 also updates the Mobile Home Banner automatically!)</p>
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" id="ve-add-slide" class="btn btn-outline-navy btn-sm">+ Add Banner Slide</button>
              <button type="button" id="ve-save-slides" class="btn btn-primary btn-sm">Save Slider Banners</button>
            </div>
          </div>
          ${heroSlides
            .map(
              (s, i) => `
              <div class="admin-item-card" data-slide-idx="${i}">
                <div class="admin-item-card__bar">
                  <strong>Banner Slide #${i + 1}: ${escapeHtml(s.title || "New Slide")}</strong>
                  <div style="display:flex;gap:6px;">
                    <button type="button" class="btn btn-subtle btn-sm" data-slide-up="${i}">↑</button>
                    <button type="button" class="btn btn-subtle btn-sm" data-slide-down="${i}">↓</button>
                    <button type="button" class="btn btn-danger btn-sm" data-slide-del="${i}">Delete</button>
                  </div>
                </div>
                <div class="admin-grid-2">
                  ${ctx.renderMediaPickerField({ id: `hero-img-${i}`, label: "Banner Photo", value: s.imageUrl || "" })}
                  <div class="ts-field"><label class="ts-label">Main Heading</label><input class="ts-input" data-f="title" value="${escapeHtml(s.title || "")}" /></div>
                  <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label">Short Description</label><input class="ts-input" data-f="subtitle" value="${escapeHtml(s.subtitle || "")}" /></div>
                  <div class="ts-field"><label class="ts-label">Button Text</label><input class="ts-input" data-f="ctaLabel" value="${escapeHtml(s.ctaLabel || "Shop Now")}" /></div>
                  <div class="ts-field"><label class="ts-label">Button Opens Page</label><input class="ts-input font-mono" data-f="ctaHref" value="${escapeHtml(s.ctaHref || "/shop")}" /></div>
                </div>
              </div>`
            )
            .join("")}
        </div>

        <div class="admin-panel" style="margin-top:20px;">
          <div class="admin-panel__header">
            <div>
              <h3 class="admin-panel__title">📊 Homepage Stats Strip (Below Hero)</h3>
              <p class="text-muted" style="margin:4px 0 0;font-size:0.82rem;">Edit the 4 dark-navy trust/stats counters shown below the Home hero slider.</p>
            </div>
            <button type="button" id="ve-save-stats" class="btn btn-primary btn-sm">Save Stats Strip</button>
          </div>
          <div class="admin-grid-2" style="margin-top:12px;">
            ${(
              Array.isArray(homeSections.statsStrip) && homeSections.statsStrip.length > 0
                ? homeSections.statsStrip
                : [
                    { value: "10,000+", label: "T-Shirts Printed" },
                    { value: "100%", label: "Island-Wide Delivery" },
                    { value: "5–7 Days", label: "Fast Turnaround" },
                    { value: "Direct", label: "Homagama Factory" }
                  ]
            )
              .map(
                (st, idx) => `
                <div class="admin-item-card" data-stat-idx="${idx}" style="margin:0;">
                  <div class="ts-field" style="margin-bottom:8px;">
                    <label class="ts-label">Stat #${idx + 1} Number / Highlight</label>
                    <input class="ts-input" data-stat-f="value" value="${escapeHtml(st.value || "")}" />
                  </div>
                  <div class="ts-field" style="margin:0;">
                    <label class="ts-label">Stat #${idx + 1} Label</label>
                    <input class="ts-input" data-stat-f="label" value="${escapeHtml(st.label || "")}" />
                  </div>
                </div>`
              )
              .join("")}
          </div>
        </div>
      `;
    }

    if (activePageId === "shop") {
      return `
        <div class="admin-panel" style="margin-top:20px;">
          <div class="admin-panel__header">
            <div>
              <h3 class="admin-panel__title">🛍️ Shop Top Banner &amp; Collection Headings</h3>
              <p class="text-muted" style="margin:4px 0 0;font-size:0.82rem;">
                Upload a custom top banner for Shop, Sublimation, and Corporate pages.<br/>
                <strong>Recommended Size: 1600 × 260 px</strong> (Wide landscape banner — JPG, PNG, or WebP).
              </p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" id="ve-clear-shop-banner" class="btn btn-subtle btn-sm">Use Default Strip</button>
              <button type="button" id="ve-save-shop-banner" class="btn btn-primary btn-sm">Save Shop Settings</button>
            </div>
          </div>
          <div style="margin-top:12px;">
            ${ctx.renderMediaPickerField({
              id: "shop-top-banner-img",
              label: "Shop Top Banner Photo (Recommended: 1600 × 260 px)",
              value: pages.shop.bannerImageUrl || "",
              placeholder: "Upload or choose a 1600 × 260 px wide banner image"
            })}
          </div>
          <div class="admin-grid-2" style="margin-top:18px;padding-top:16px;border-top:1px solid var(--border-subtle);">
            <div class="ts-field">
              <label class="ts-label" for="shop-sub-title">Sublimation T-Shirts Heading</label>
              <input class="ts-input" id="shop-sub-title" value="${escapeHtml(pages.shop.sublimationTitle || "High Quality Sublimation T-Shirts")}" />
            </div>
            <div class="ts-field">
              <label class="ts-label" for="shop-corp-title">Corporate T-Shirts Heading</label>
              <input class="ts-input" id="shop-corp-title" value="${escapeHtml(pages.shop.corporateTitle || "Best Corporate T-Shirts")}" />
            </div>
            <div class="ts-field">
              <label class="ts-label" for="shop-sub-desc">Sublimation T-Shirts Description</label>
              <textarea class="ts-textarea" id="shop-sub-desc" rows="4">${escapeHtml(pages.shop.sublimationDesc || "Elevate your team's style with Thread & Stitch. Our sublimation printed T-shirts are perfect for sports clubs, schools, and cricket teams. With vibrant designs and superior quality, these T-shirts make a statement both on and off the field. Each T-shirt is meticulously crafted at our Homagama workshop using cutting-edge sublimation printing techniques, ensuring long-lasting color, comfort, and island-wide delivery.")}</textarea>
            </div>
            <div class="ts-field">
              <label class="ts-label" for="shop-corp-desc">Corporate T-Shirts Description</label>
              <textarea class="ts-textarea" id="shop-corp-desc" rows="4">${escapeHtml(pages.shop.corporateDesc || "Transform your brand image with Thread & Stitch's corporate tees. Customized for schools and businesses from our Homagama workshop, our innovative and reliable T-shirt printing service in Sri Lanka ensures top quality. Stand out with custom logo decorating methods, trust us for uniform T-shirts that make brand evangelists, and enjoy island-wide delivery.")}</textarea>
            </div>
          </div>
        </div>
      `;
    }

    if (activePageId === "gallery") {
      const items = pages.gallery.items || [];
      const catNames = (ctx.cms?.categories || []).map((c) => c.name).filter(Boolean);
      return `
        <div class="admin-panel">
          <div class="admin-panel__head">
            <div>
              <h2 style="margin:0;">📸 Portfolio Gallery Photos (${items.length})</h2>
              <p class="text-muted" style="margin:4px 0 0;font-size:0.82rem;">Add or remove past project photos. Filter buttons on the Gallery page update automatically from the Category you pick!</p>
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" id="ve-add-gal" class="btn btn-outline-navy btn-sm">+ Add Project Photo</button>
              <button type="button" id="ve-save-pages" class="btn btn-primary btn-sm">Save Gallery</button>
            </div>
          </div>
          <div class="admin-grid-2">
            ${items
              .map(
                (item, i) => `
                <div class="admin-item-card" data-gal-idx="${i}" style="margin:0;">
                  <div class="admin-item-card__bar">
                    <strong>#${i + 1}: ${escapeHtml(item.title || "Photo")}</strong>
                    <button type="button" class="btn btn-danger btn-sm" data-del-gal="${i}">Delete</button>
                  </div>
                  ${ctx.renderMediaPickerField({ id: `pg-gal-img-${i}`, label: "Photo", value: item.imageUrl || "" })}
                  <div class="admin-grid-2" style="margin-top:10px;">
                    <div class="ts-field"><label class="ts-label">Project Title</label><input class="ts-input" data-f="title" value="${escapeHtml(item.title || "")}" placeholder="e.g. Corporate Navy Polos" /></div>
                    <div class="ts-field">
                      <label class="ts-label">Category Tab</label>
                      <input class="ts-input" list="gal-cat-suggestions" data-f="category" value="${escapeHtml(item.category || "T-Shirts")}" />
                    </div>
                    <div class="ts-field"><label class="ts-label">Print / Embroidery Type</label><input class="ts-input" data-f="printMethod" value="${escapeHtml(item.printMethod || "")}" placeholder="e.g. Embroidery, Screen Print" /></div>
                    <div class="ts-field"><label class="ts-label">Client / Event Note</label><input class="ts-input" data-f="clientType" value="${escapeHtml(item.clientType || "")}" placeholder="Optional" /></div>
                  </div>
                </div>`
              )
              .join("")}
          </div>
          <datalist id="gal-cat-suggestions">
            ${catNames.map((n) => `<option value="${escapeHtml(n)}"></option>`).join("")}
          </datalist>
        </div>
      `;
    }

    if (activePageId === "sizeGuide") {
      const tables = pages.sizeGuide.tables || [];
      return `
        <div class="admin-panel">
          <div class="admin-panel__head">
            <div>
              <h2 style="margin:0;">📏 Size Chart Tables (${tables.length})</h2>
              <p class="text-muted" style="margin:4px 0 0;font-size:0.82rem;">Edit measurements in <strong>Centimeters (cm)</strong> — <strong>Inches (in)</strong> are calculated automatically! Updates both the Size Guide page &amp; Product Size popup.</p>
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" id="ve-add-sgt" class="btn btn-outline-navy btn-sm">+ Add Size Table</button>
              <button type="button" id="ve-save-pages" class="btn btn-primary btn-sm">Save Size Charts</button>
            </div>
          </div>
          ${tables
            .map(
              (t, tIdx) => `
              <div class="admin-item-card" data-sgt-idx="${tIdx}">
                <div class="admin-item-card__bar">
                  <strong>Size Table #${tIdx + 1}</strong>
                  <button type="button" class="btn btn-danger btn-sm" data-del-sgt="${tIdx}">Delete Table</button>
                </div>
                <div class="admin-grid-2" style="margin-bottom:12px;">
                  <div class="ts-field"><label class="ts-label">Table Name (e.g. Crew Neck &amp; Polo Regular Fit)</label><input class="ts-input" data-f="title" value="${escapeHtml(t.title || "")}" /></div>
                  <div class="ts-field"><label class="ts-label">Short Fit Note</label><input class="ts-input" data-f="note" value="${escapeHtml(t.note || "")}" /></div>
                </div>
                <div class="ts-table-wrap">
                  <table class="ts-table">
                    <thead>
                      <tr><th>Size Label</th><th>Chest (cm)</th><th>Length (cm)</th><th>Shoulder (cm)</th><th></th></tr>
                    </thead>
                    <tbody>
                      ${(t.cm || [])
                        .map(
                          (r, rIdx) => `
                          <tr data-sg-row="${rIdx}">
                            <td><input class="ts-input font-mono" style="min-height:36px;width:90px;font-weight:700;" data-rf="size" value="${escapeHtml(r.size)}" /></td>
                            <td><input class="ts-input font-mono" type="number" step="0.5" style="min-height:36px;width:100px;" data-rf="chest" value="${escapeHtml(r.chest)}" /></td>
                            <td><input class="ts-input font-mono" type="number" step="0.5" style="min-height:36px;width:100px;" data-rf="length" value="${escapeHtml(r.length)}" /></td>
                            <td><input class="ts-input font-mono" type="number" step="0.5" style="min-height:36px;width:100px;" data-rf="shoulder" value="${escapeHtml(r.shoulder)}" /></td>
                            <td><button type="button" class="btn btn-danger btn-sm" data-del-sgrow="${tIdx}:${rIdx}">✕</button></td>
                          </tr>`
                        )
                        .join("")}
                    </tbody>
                  </table>
                </div>
                <div style="margin-top:10px;">
                  <button type="button" class="btn btn-subtle btn-sm" data-add-sgrow="${tIdx}">+ Add Size Row (e.g. 3XL)</button>
                </div>
              </div>`
            )
            .join("")}
        </div>
      `;
    }

    if (activePageId === "customOrders") {
      const pms = pages.customOrders.printMethodsSummary || [];
      return `
        <div class="admin-panel">
          <div class="admin-panel__head">
            <div>
              <h2 style="margin:0;">🖨️ Printing &amp; Embroidery Method Cards (${pms.length})</h2>
              <p class="text-muted" style="margin:4px 0 0;font-size:0.82rem;">✓ Auto-linked: Changes here update BOTH <strong>Custom Orders</strong> and <strong>Get a Quote</strong> pages automatically!</p>
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" id="ve-add-pm" class="btn btn-outline-navy btn-sm">+ Add Print Method</button>
              <button type="button" id="ve-save-pages" class="btn btn-primary btn-sm">Save Print Methods</button>
            </div>
          </div>
          <div class="admin-grid-2">
            ${pms
              .map(
                (pm, i) => `
                <div class="admin-item-card" data-pm-idx="${i}" style="margin:0;">
                  <div class="admin-item-card__bar">
                    <strong>${escapeHtml(pm.name || "Print Method")}</strong>
                    <button type="button" class="btn btn-danger btn-sm" data-del-pm="${i}">Delete</button>
                  </div>
                  <div class="admin-grid-2">
                    <div class="ts-field"><label class="ts-label">Method Name</label><input class="ts-input" data-f="name" value="${escapeHtml(pm.name || "")}" /></div>
                    <div class="ts-field"><label class="ts-label">Minimum Qty (MOQ)</label><input class="ts-input font-mono" data-f="moq" value="${escapeHtml(pm.moq || "15 pcs")}" /></div>
                    <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label">Best For</label><input class="ts-input" data-f="bestFor" value="${escapeHtml(pm.bestFor || "")}" /></div>
                    <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label">Extra Note</label><input class="ts-input" data-f="note" value="${escapeHtml(pm.note || "")}" /></div>
                  </div>
                </div>`
              )
              .join("")}
          </div>
        </div>
      `;
    }

    if (activePageId === "about") {
      const caps = pages.about.capabilities || [];
      return `
        <div class="admin-panel">
          <div class="admin-panel__head">
            <div>
              <h2 style="margin:0;">🏭 Workshop Capabilities Cards (${caps.length})</h2>
              <p class="text-muted" style="margin:4px 0 0;font-size:0.82rem;">Add or remove capability boxes on the About Us page. (Texts can also be clicked directly in the preview above!)</p>
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" id="ve-add-cap" class="btn btn-outline-navy btn-sm">+ Add Card</button>
              <button type="button" id="ve-save-pages" class="btn btn-primary btn-sm">Save Cards</button>
            </div>
          </div>
          <div class="admin-grid-2">
            ${caps
              .map(
                (cap, i) => `
                <div class="admin-item-card" data-cap-idx="${i}" style="margin:0;">
                  <div class="admin-item-card__bar">
                    <strong>Card #${i + 1}</strong>
                    <button type="button" class="btn btn-danger btn-sm" data-del-cap="${i}">Delete</button>
                  </div>
                  <div class="ts-field" style="margin-bottom:8px;"><label class="ts-label">Title</label><input class="ts-input" data-f="title" value="${escapeHtml(cap.title || "")}" /></div>
                  <div class="ts-field"><label class="ts-label">Description</label><input class="ts-input" data-f="description" value="${escapeHtml(cap.description || "")}" /></div>
                </div>`
              )
              .join("")}
          </div>
        </div>
      `;
    }

    if (activePageId === "faq") {
      return `
        <div class="ts-alert ts-alert--info">
          <strong>Want to add or remove FAQ questions?</strong> Go to <a href="#content" style="font-weight:800;text-decoration:underline;">⭐ Reviews, Logos &amp; FAQs</a> — any FAQ you add there updates both this FAQ Page and the Contact Page automatically!
        </div>
      `;
    }

    return `
      <div class="ts-alert ts-alert--info">
        <strong>✓ Auto-Linked Contact Details:</strong> Your Phone, WhatsApp, Email, Address, Opening Hours &amp; Google Map automatically sync from <a href="#settings" style="font-weight:800;text-decoration:underline;">⚙️ Store Info &amp; Contact</a> (or click them directly in the live preview above!).
      </div>
    `;
  }

  function render() {
    const activePage = VISUAL_PAGES.find((p) => p.id === activePageId) || VISUAL_PAGES[0];
    const previewSrc = resolveRouteHref(activePage.previewPath);
    const fullEditorSrc = resolveRouteHref(activePage.fullPath);

    container.innerHTML = `
      <!-- 1. Choose Page Bar -->
      <div class="admin-subtabs" style="margin-bottom:14px;">
        ${VISUAL_PAGES.map(
          (p) =>
            `<button type="button" class="admin-subtab ${p.id === activePageId ? "is-active" : ""}" data-vpage="${escapeHtml(p.id)}">${escapeHtml(p.label)}</button>`
        ).join("")}
      </div>

      <!-- 2. Live Interactive Visual Webpage Preview -->
      <div class="admin-panel" style="padding:0;overflow:hidden;border:2px solid var(--bb-cobalt);">
        <div style="background:#1A1A1A;color:#fff;padding:10px 16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
          <div style="display:flex;align-items:center;gap:10px;font-size:0.86rem;">
            <span style="background:#B3D236;color:#000;padding:3px 10px;border-radius:999px;font-weight:800;font-size:0.74rem;">CLICK TO EDIT</span>
            <span><strong>${escapeHtml(activePage.label)}</strong> — Click any green-dashed heading, text, or photo below to change it!</span>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" id="ve-reload-frame" class="btn btn-subtle btn-sm" style="min-height:32px;padding:4px 10px;">↻ Refresh Preview</button>
            <a href="${escapeHtml(fullEditorSrc)}" class="btn btn-primary btn-sm" style="min-height:32px;padding:4px 12px;">⛶ Open Full Screen</a>
          </div>
        </div>
        <iframe
          id="admin-live-preview-frame"
          src="${escapeHtml(previewSrc)}"
          title="Live Visual Editor — ${escapeHtml(activePage.label)}"
          style="width:100%;height:560px;border:0;display:block;background:#fff;"
        ></iframe>
      </div>

      <!-- 3. Simple Add/Remove List Manager for This Page -->
      ${renderListManagerBelow()}
    `;

    ctx.bindMediaPickerButtons(container);

    container.querySelectorAll("[data-vpage]").forEach((btn) => {
      btn.addEventListener("click", () => {
        syncListSectionFromDom();
        activePageId = btn.getAttribute("data-vpage");
        render();
      });
    });

    container.querySelector("#ve-reload-frame")?.addEventListener("click", reloadPreviewFrame);

    // Shop top banner & collection headings events
    container.querySelector("#ve-save-shop-banner")?.addEventListener("click", async () => {
      pages.shop.bannerImageUrl = container.querySelector("#shop-top-banner-img")?.value?.trim() || "";
      pages.shop.sublimationTitle = container.querySelector("#shop-sub-title")?.value?.trim() || "";
      pages.shop.sublimationDesc = container.querySelector("#shop-sub-desc")?.value?.trim() || "";
      pages.shop.corporateTitle = container.querySelector("#shop-corp-title")?.value?.trim() || "";
      pages.shop.corporateDesc = container.querySelector("#shop-corp-desc")?.value?.trim() || "";
      await savePagesData("Shop banner & collection headings saved live!");
    });
    container.querySelector("#ve-clear-shop-banner")?.addEventListener("click", async () => {
      pages.shop.bannerImageUrl = "";
      await savePagesData("Switched back to default 7-tile strip!");
      render();
    });

    // Home stats strip save
    container.querySelector("#ve-save-stats")?.addEventListener("click", async () => {
      syncListSectionFromDom();
      const rows = Array.from(container.querySelectorAll("[data-stat-idx]")).map((card) => ({
        value: card.querySelector("[data-stat-f='value']")?.value?.trim() || "",
        label: card.querySelector("[data-stat-f='label']")?.value?.trim() || ""
      }));
      homeSections.statsStrip = rows;
      await saveHomeSlides("Homepage stats strip saved & updated live!");
    });

    // Home slider events
    container.querySelector("#ve-save-slides")?.addEventListener("click", async () => {
      syncListSectionFromDom();
      await saveHomeSlides();
    });
    container.querySelector("#ve-add-slide")?.addEventListener("click", () => {
      syncListSectionFromDom();
      heroSlides.push({
        id: makeId("hero"),
        eyebrow: "Custom Apparel",
        title: "New Banner Heading",
        subtitle: "Describe your offer or T-shirt line here.",
        ctaLabel: "Shop Now",
        ctaHref: "/shop",
        imageUrl: "/images/tshirt-lk/hero-banner-1.webp",
        isVisible: true
      });
      render();
    });
    container.querySelectorAll("[data-slide-up]").forEach((b) =>
      b.addEventListener("click", () => {
        syncListSectionFromDom();
        moveItem(heroSlides, Number(b.getAttribute("data-slide-up")), -1);
        render();
      })
    );
    container.querySelectorAll("[data-slide-down]").forEach((b) =>
      b.addEventListener("click", () => {
        syncListSectionFromDom();
        moveItem(heroSlides, Number(b.getAttribute("data-slide-down")), 1);
        render();
      })
    );
    container.querySelectorAll("[data-slide-del]").forEach((b) =>
      b.addEventListener("click", () => {
        syncListSectionFromDom();
        heroSlides.splice(Number(b.getAttribute("data-slide-del")), 1);
        render();
      })
    );

    // Save Pages button (Gallery / Size Guide / Print Methods / About Cards)
    container.querySelector("#ve-save-pages")?.addEventListener("click", async () => {
      syncListSectionFromDom();
      await savePagesData();
      render();
    });

    // Gallery events
    container.querySelector("#ve-add-gal")?.addEventListener("click", () => {
      syncListSectionFromDom();
      pages.gallery.items.unshift({
        id: makeId("gal"),
        title: "New Custom Order",
        category: "T-Shirts",
        printMethod: "Screen Printing",
        clientType: "",
        imageUrl: "",
        alt: ""
      });
      render();
    });
    container.querySelectorAll("[data-del-gal]").forEach((b) =>
      b.addEventListener("click", () => {
        syncListSectionFromDom();
        pages.gallery.items.splice(Number(b.getAttribute("data-del-gal")), 1);
        render();
      })
    );

    // Size Guide table events
    container.querySelector("#ve-add-sgt")?.addEventListener("click", () => {
      syncListSectionFromDom();
      pages.sizeGuide.tables.push({
        id: makeId("sg"),
        title: "New Garment Size Chart",
        note: "Actual garment measurements (+/- 1 cm).",
        columns: ["Size", "Chest", "Length", "Shoulder"],
        cm: [
          { size: "S", chest: 98, length: 68, shoulder: 44 },
          { size: "M", chest: 103, length: 71, shoulder: 46 },
          { size: "L", chest: 108, length: 73, shoulder: 48 },
          { size: "XL", chest: 113, length: 75, shoulder: 50 }
        ],
        in: []
      });
      render();
    });
    container.querySelectorAll("[data-del-sgt]").forEach((b) =>
      b.addEventListener("click", () => {
        syncListSectionFromDom();
        pages.sizeGuide.tables.splice(Number(b.getAttribute("data-del-sgt")), 1);
        render();
      })
    );
    container.querySelectorAll("[data-add-sgrow]").forEach((b) =>
      b.addEventListener("click", () => {
        syncListSectionFromDom();
        const tIdx = Number(b.getAttribute("data-add-sgrow"));
        pages.sizeGuide.tables[tIdx]?.cm?.push({ size: "XXL", chest: 118, length: 77, shoulder: 52 });
        render();
      })
    );
    container.querySelectorAll("[data-del-sgrow]").forEach((b) =>
      b.addEventListener("click", () => {
        syncListSectionFromDom();
        const [tIdx, rIdx] = b.getAttribute("data-del-sgrow").split(":").map(Number);
        pages.sizeGuide.tables[tIdx]?.cm?.splice(rIdx, 1);
        render();
      })
    );

    // Print methods events
    container.querySelector("#ve-add-pm")?.addEventListener("click", () => {
      syncListSectionFromDom();
      pages.customOrders.printMethodsSummary.push({
        id: makeId("pm"),
        name: "New Print Method",
        moq: "15 pcs",
        bestFor: "",
        note: ""
      });
      render();
    });
    container.querySelectorAll("[data-del-pm]").forEach((b) =>
      b.addEventListener("click", () => {
        syncListSectionFromDom();
        pages.customOrders.printMethodsSummary.splice(Number(b.getAttribute("data-del-pm")), 1);
        render();
      })
    );

    // About capabilities events
    container.querySelector("#ve-add-cap")?.addEventListener("click", () => {
      syncListSectionFromDom();
      pages.about.capabilities.push({ title: "New Capability", description: "" });
      render();
    });
    container.querySelectorAll("[data-del-cap]").forEach((b) =>
      b.addEventListener("click", () => {
        syncListSectionFromDom();
        pages.about.capabilities.splice(Number(b.getAttribute("data-del-cap")), 1);
        render();
      })
    );
  }

  render();
}
