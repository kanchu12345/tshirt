/**
 * Thread & Stitch Admin — #catalog Tab (👕 T-Shirts & Categories)
 *
 * - Add / Edit / Duplicate / Delete T-Shirts & Products
 * - Optional Minimum Order Qty (MOQ) & Optional Maximum Order Qty
 * - Per-Color Swatches with Color Picker, Quick Preset Chips & Per-Color Photo Upload
 * - Add / Edit / Reorder / Delete Categories & Menu Dropdown Subcategories (auto-synced everywhere)
 */

import { formatLkr, makeId, slugify } from "../format.js";
import { resolveAssetUrl } from "../path-utils.js";
import { escapeHtml } from "../store.js";

const COLOR_PRESETS = [
  { name: "Jet Black", hex: "#14161A" },
  { name: "Pure White", hex: "#FFFFFF" },
  { name: "Midnight Navy", hex: "#0F1D3A" },
  { name: "Royal Blue", hex: "#1B469B" },
  { name: "Sky Blue", hex: "#62A9DC" },
  { name: "Chilly Red", hex: "#D62828" },
  { name: "Maroon", hex: "#6E1627" },
  { name: "Army Green", hex: "#4B5D3E" },
  { name: "Teal Green", hex: "#0D7377" },
  { name: "Gray Melange", hex: "#9CA3AF" },
  { name: "Mustard Yellow", hex: "#D97706" }
];

function moveItem(arr, idx, dir) {
  const next = idx + dir;
  if (next < 0 || next >= arr.length) return;
  const [item] = arr.splice(idx, 1);
  arr.splice(next, 0, item);
}

export async function renderAdminCatalog(container, ctx) {
  let categories = structuredClone(ctx.cms?.categories || []);
  let products = structuredClone(ctx.cms?.products || []);
  let subtab = "products";
  let editingProductId = null;
  let editingCategoryId = null;
  let searchQ = "";
  let catFilter = "";

  const symbol = ctx.cms?.siteSettings?.currencySymbol || "Rs.";

  async function syncCategoriesIntoNavigation() {
    const nav = structuredClone(ctx.cms?.navigation || {});
    const sortedCats = [...categories]
      .filter((c) => c && c.slug && c.isVisible !== false)
      .sort((a, b) => (Number(a.displayOrder) || 99) - (Number(b.displayOrder) || 99));

    nav.mainCategories = sortedCats.map((c) => ({
      id: c.id || `cat-${c.slug}`,
      label: c.name,
      slug: c.slug,
      href: `/shop/${c.slug}`,
      isVisible: c.isVisible !== false,
      subcategories: (c.subcategories || []).filter(Boolean).map((subLabel) => {
        const sSlug = slugify(subLabel);
        return {
          label: subLabel,
          slug: sSlug,
          href: `/shop/${c.slug}?style=${sSlug}`
        };
      })
    }));

    await ctx.saveSection("navigation", nav, "Top Menu & Dropdowns synced!");
  }

  async function saveCatalog(message, { syncNav = false } = {}) {
    await ctx.saveSection("catalog", { categories, products }, message);
    if (syncNav) {
      await syncCategoriesIntoNavigation();
    }
  }

  // -------------------------------------------------------------------------
  // PRODUCT EDITOR (Add / Edit T-Shirt + Colour Photos + Optional Min/Max Qty)
  // -------------------------------------------------------------------------
  function renderProductEditor(prod) {
    const colors = Array.isArray(prod.colors) ? prod.colors : [];
    const gallery = Array.isArray(prod.galleryImages) ? prod.galleryImages : [];
    const activeCatObj =
      categories.find((c) => c.slug === prod.categorySlug) || categories[0] || null;
    const subOptions = Array.isArray(activeCatObj?.subcategories)
      ? activeCatObj.subcategories.filter(Boolean)
      : [];

    const moqVal = Number(prod.moq) > 0 ? String(prod.moq) : "";
    const maxQtyVal = Number(prod.maxOrderQty) > 0 ? String(prod.maxOrderQty) : "";

    container.innerHTML = `
      <div class="admin-panel">
        <div class="admin-panel__head">
          <h2>${prod.id ? `✏️ Edit Product: ${escapeHtml(prod.title)}` : "➕ Add New T-Shirt / Product"}</h2>
          <div style="display:flex;gap:8px;">
            <button type="button" id="pe-cancel" class="btn btn-subtle btn-sm">← Back to List</button>
            <button type="button" id="pe-save-top" class="btn btn-primary btn-sm">Save Product</button>
          </div>
        </div>

        <div class="admin-grid-2">
          <div class="ts-field" style="grid-column:1/-1;">
            <label class="ts-label" for="pe-title">T-Shirt / Product Title *</label>
            <input class="ts-input" id="pe-title" value="${escapeHtml(prod.title || "")}" placeholder="e.g. Corporate 220 GSM Pique Polo T-Shirt" />
          </div>

          <div class="ts-field">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;">
              <label class="ts-label" for="pe-cat" style="margin:0;">Category (Top Menu)</label>
              <div style="display:flex;gap:10px;align-items:center;">
                <button type="button" id="pe-quick-add-cat" style="border:0;background:none;color:var(--bb-cobalt);font-size:0.78rem;font-weight:800;cursor:pointer;">+ New</button>
                <button type="button" id="pe-quick-edit-cat" style="border:0;background:none;color:var(--text-secondary);font-size:0.78rem;font-weight:700;cursor:pointer;">Edit</button>
                <button type="button" id="pe-quick-del-cat" style="border:0;background:none;color:#DC2626;font-size:0.78rem;font-weight:700;cursor:pointer;">Delete</button>
              </div>
            </div>
            <select class="ts-select" id="pe-cat">
              ${categories
                .map(
                  (c) =>
                    `<option value="${escapeHtml(c.slug)}" ${prod.categorySlug === c.slug ? "selected" : ""}>${escapeHtml(c.name)}</option>`
                )
                .join("")}
            </select>
          </div>

          <div class="ts-field">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;">
              <label class="ts-label" for="pe-subcat" style="margin:0;">Style / Subcategory Filter (Optional)</label>
              <div style="display:flex;gap:10px;align-items:center;">
                <button type="button" id="pe-quick-add-sub" style="border:0;background:none;color:var(--bb-cobalt);font-size:0.78rem;font-weight:800;cursor:pointer;">+ New</button>
                <button type="button" id="pe-quick-edit-sub" style="border:0;background:none;color:var(--text-secondary);font-size:0.78rem;font-weight:700;cursor:pointer;">Edit</button>
                <button type="button" id="pe-quick-del-sub" style="border:0;background:none;color:#DC2626;font-size:0.78rem;font-weight:700;cursor:pointer;">Delete</button>
              </div>
            </div>
            <select class="ts-select" id="pe-subcat">
              <option value="">— None / Show in All —</option>
              ${subOptions
                .map(
                  (sub) =>
                    `<option value="${escapeHtml(sub)}" ${prod.subcategory === sub ? "selected" : ""}>${escapeHtml(sub)}</option>`
                )
                .join("")}
              ${
                prod.subcategory && !subOptions.includes(prod.subcategory)
                  ? `<option value="${escapeHtml(prod.subcategory)}" selected>${escapeHtml(prod.subcategory)}</option>`
                  : ""
              }
            </select>
          </div>

          <div class="ts-field">
            <label class="ts-label" for="pe-price">Price (${escapeHtml(symbol)})</label>
            <input class="ts-input font-mono" type="number" min="0" id="pe-price" value="${escapeHtml(prod.startingPriceLkr ?? 1650)}" />
          </div>

          <div class="ts-field">
            <label class="ts-label" for="pe-badge">Highlight Badge (Optional)</label>
            <input class="ts-input" id="pe-badge" value="${escapeHtml(prod.badge || "")}" placeholder="e.g. Best Seller, New Arrival" />
          </div>

          <div class="ts-field">
            <label class="ts-label" for="pe-moq">Minimum Order Qty / MOQ (Optional)</label>
            <input class="ts-input font-mono" type="number" min="0" id="pe-moq" value="${escapeHtml(moqVal)}" placeholder="Leave blank for no minimum (1 pc)" />
          </div>

          <div class="ts-field">
            <label class="ts-label" for="pe-maxQty">Maximum Order Qty (Optional)</label>
            <input class="ts-input font-mono" type="number" min="0" id="pe-maxQty" value="${escapeHtml(maxQtyVal)}" placeholder="Leave blank for no maximum limit" />
          </div>

          <div class="ts-field">
            <label class="ts-label" for="pe-fabric">Fabric (Optional)</label>
            <input class="ts-input" id="pe-fabric" value="${escapeHtml(prod.fabric || "")}" placeholder="e.g. 100% Combed Cotton / 65-35 Pique" />
          </div>

          <div class="ts-field">
            <label class="ts-label" for="pe-gsm">Thickness / GSM (Optional)</label>
            <input class="ts-input font-mono" id="pe-gsm" value="${escapeHtml(prod.gsm || "")}" placeholder="e.g. 220 GSM" />
          </div>

          <div class="ts-field">
            <label class="ts-label" for="pe-sizes">Available Sizes (comma-separated)</label>
            <input class="ts-input font-mono" id="pe-sizes" value="${escapeHtml((prod.sizes || ["XS", "S", "M", "L", "XL", "XXL"]).join(", "))}" />
          </div>

          <div class="ts-field">
            <label class="ts-label" for="pe-prints">Print / Embroidery Options (Optional)</label>
            <input class="ts-input" id="pe-prints" value="${escapeHtml((prod.printMethods || []).join(", "))}" placeholder="Screen Printing, DTF Printing, Embroidery" />
          </div>

          <div class="ts-field" style="grid-column:1/-1;">
            ${ctx.renderMediaPickerField({
              id: "pe-imageUrl",
              label: "Main Cover Photo (If left blank, Colour #1 photo is used automatically)",
              value: prod.imageUrl || ""
            })}
          </div>

          <div class="ts-field" style="grid-column:1/-1;">
            <label class="ts-label" for="pe-short">Short Summary (1–2 lines)</label>
            <textarea class="ts-textarea" style="min-height:64px;" id="pe-short">${escapeHtml(prod.shortDescription || "")}</textarea>
          </div>

          <div class="ts-field" style="grid-column:1/-1;">
            <label class="ts-label" for="pe-desc">Full Product Description (Optional)</label>
            <textarea class="ts-textarea" id="pe-desc">${escapeHtml(prod.description || "")}</textarea>
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:22px;margin:16px 0;">
          <label style="display:inline-flex;align-items:center;gap:8px;font-weight:700;cursor:pointer;">
            <input type="checkbox" id="pe-featured" ${prod.featured ? "checked" : ""} /> Show in Homepage Featured Section
          </label>
          <label style="display:inline-flex;align-items:center;gap:8px;font-weight:700;cursor:pointer;">
            <input type="checkbox" id="pe-visible" ${prod.isVisible !== false ? "checked" : ""} /> Visible on Website
          </label>
        </div>

        <!-- Per-Color Swatches & Photos -->
        <div style="margin-top:22px;padding-top:18px;border-top:2px solid var(--border-subtle);">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">
            <div>
              <h3 style="margin:0;font-family:var(--font-display);">🎨 T-Shirt Colours &amp; Colour Photos (${colors.length})</h3>
              <p class="text-muted" style="margin:3px 0 0;font-size:0.8rem;">Upload a photo for each colour — when customers click a colour dot, the T-shirt photo switches automatically!</p>
            </div>
            <button type="button" id="pe-add-color" class="btn btn-primary btn-sm">+ Add Blank Colour</button>
          </div>

          <!-- 1-Click Quick Preset Colour Chips -->
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:14px;padding:10px;background:var(--bb-ice);border-radius:var(--radius-sm);">
            <span style="font-size:0.76rem;font-weight:700;color:var(--text-muted);margin-right:4px;">Quick Add Colour:</span>
            ${COLOR_PRESETS.map(
              (preset) => `
              <button type="button" class="btn btn-subtle btn-sm" data-preset-name="${escapeHtml(preset.name)}" data-preset-hex="${escapeHtml(preset.hex)}" style="min-height:30px;padding:3px 9px;font-size:0.75rem;display:inline-flex;align-items:center;gap:5px;">
                <span style="width:12px;height:12px;border-radius:999px;background:${escapeHtml(preset.hex)};border:1px solid rgba(0,0,0,0.25);display:inline-block;"></span>
                <span>+ ${escapeHtml(preset.name)}</span>
              </button>`
            ).join("")}
          </div>

          ${
            colors.length === 0
              ? `<p class="text-muted" style="padding:14px;text-align:center;border:1px dashed var(--border-subtle);border-radius:var(--radius-sm);">No colour variations yet. Click a Quick Add Colour above or "+ Add Blank Colour".</p>`
              : colors
                  .map(
                    (c, idx) => `
                    <div class="admin-item-card" data-pcolor-idx="${idx}" style="padding:12px;">
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                        <strong style="font-size:0.86rem;display:inline-flex;align-items:center;gap:8px;">
                          <span style="width:16px;height:16px;border-radius:999px;background:${escapeHtml(c.hex || "#06142B")};border:1px solid rgba(0,0,0,0.25);display:inline-block;"></span>
                          Colour #${idx + 1}: ${escapeHtml(c.name || "Colour")}
                        </strong>
                        <div style="display:flex;gap:6px;">
                          <button type="button" class="btn btn-subtle btn-sm" data-pcolor-up="${idx}">↑</button>
                          <button type="button" class="btn btn-subtle btn-sm" data-pcolor-down="${idx}">↓</button>
                          <button type="button" class="btn btn-danger btn-sm" data-del-pcolor="${idx}">Delete</button>
                        </div>
                      </div>
                      <div class="admin-grid-2" style="align-items:end;">
                        <div class="ts-field">
                          <label class="ts-label">Colour Name</label>
                          <input class="ts-input" data-cf="name" value="${escapeHtml(c.name || "")}" placeholder="e.g. Midnight Navy" />
                        </div>
                        <div class="ts-field">
                          <label class="ts-label">Colour Swatch Dot</label>
                          <div style="display:flex;gap:8px;align-items:center;">
                            <input type="color" data-cf="hexPicker" value="${escapeHtml(/^#[0-9a-f]{6}$/i.test(c.hex || "") ? c.hex : "#06142B")}" style="width:44px;height:42px;border:1px solid var(--border-subtle);border-radius:var(--radius-sm);cursor:pointer;" />
                            <input class="ts-input font-mono" data-cf="hex" value="${escapeHtml(c.hex || "#06142B")}" />
                          </div>
                        </div>
                      </div>
                      <div style="margin-top:10px;">
                        ${ctx.renderMediaPickerField({
                          id: `pe-color-img-${idx}`,
                          label: `Photo for ${c.name || `Colour #${idx + 1}`}`,
                          value: c.imageUrl || ""
                        })}
                      </div>
                    </div>`
                  )
                  .join("")
          }
        </div>

        <!-- Extra Gallery Angles -->
        <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border-subtle);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <div>
              <h3 style="margin:0;font-family:var(--font-display);">📸 Extra Angle / Detail Photos (${gallery.length}) — Optional</h3>
              <p class="text-muted" style="margin:2px 0 0;font-size:0.78rem;">Back view, collar closeup, or size tag photos.</p>
            </div>
            <button type="button" id="pe-add-gallery" class="btn btn-outline-navy btn-sm">+ Add Extra Photo</button>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            ${gallery
              .map(
                (url, gIdx) => `
                <div style="width:120px;border:1px solid var(--border-subtle);border-radius:var(--radius-sm);padding:6px;background:var(--bb-ice);text-align:center;">
                  <img src="${escapeHtml(resolveAssetUrl(url))}" alt="" style="width:100%;height:86px;object-fit:cover;border-radius:4px;" />
                  <button type="button" class="btn btn-danger btn-sm" style="margin-top:6px;width:100%;min-height:30px;font-size:0.72rem;" data-del-gal="${gIdx}">Remove</button>
                </div>`
              )
              .join("")}
          </div>
        </div>

        <details style="margin-top:18px;">
          <summary style="cursor:pointer;font-size:0.82rem;font-weight:700;color:var(--text-muted);">Advanced URL Slug &amp; Alt Text (Optional — auto-generated)</summary>
          <div class="admin-grid-2" style="margin-top:10px;">
            <div class="ts-field"><label class="ts-label" for="pe-slug">URL Slug</label><input class="ts-input font-mono" id="pe-slug" value="${escapeHtml(prod.slug || "")}" placeholder="auto-generated from title" /></div>
            <div class="ts-field"><label class="ts-label" for="pe-imageAlt">Cover Photo Alt Text</label><input class="ts-input" id="pe-imageAlt" value="${escapeHtml(prod.imageAlt || "")}" /></div>
          </div>
        </details>

        <div style="margin-top:24px;display:flex;justify-content:space-between;gap:12px;">
          ${prod.id ? `<button type="button" id="pe-delete" class="btn btn-danger btn-sm">Delete Product</button>` : `<span></span>`}
          <button type="button" id="pe-save-bottom" class="btn btn-primary btn-lg">Save &amp; Publish Product</button>
        </div>
      </div>
    `;

    ctx.bindMediaPickerButtons(container);

    container.querySelectorAll("[data-pcolor-idx]").forEach((card) => {
      const picker = card.querySelector("[data-cf='hexPicker']");
      const hexInput = card.querySelector("[data-cf='hex']");
      picker?.addEventListener("input", () => {
        if (hexInput) hexInput.value = picker.value;
      });
      hexInput?.addEventListener("input", () => {
        if (picker && /^#[0-9a-f]{6}$/i.test(hexInput.value.trim())) {
          picker.value = hexInput.value.trim();
        }
      });
    });

    function collectProductFields() {
      const v = (id) => container.querySelector(`#${id}`)?.value?.trim() || "";
      const title = v("pe-title");
      const slug = v("pe-slug") || slugify(title || "product");
      const nextColors = Array.from(container.querySelectorAll("[data-pcolor-idx]")).map((card, i) => {
        const imgVal = card.querySelector(`#pe-color-img-${i}`)?.value?.trim() || "";
        return {
          name: card.querySelector("[data-cf='name']")?.value?.trim() || "Colour",
          hex: card.querySelector("[data-cf='hex']")?.value?.trim() || "#06142B",
          ...(imgVal ? { imageUrl: imgVal } : {})
        };
      });

      const rawMoq = v("pe-moq");
      const parsedMoq = rawMoq !== "" && Number(rawMoq) > 0 ? Math.round(Number(rawMoq)) : 0;
      const rawMax = v("pe-maxQty");
      const parsedMax = rawMax !== "" && Number(rawMax) > 0 ? Math.round(Number(rawMax)) : 0;

      const primaryImg = v("pe-imageUrl") || nextColors.find((c) => c.imageUrl)?.imageUrl || "";

      return {
        ...prod,
        id: prod.id || makeId("prod"),
        title,
        slug,
        categorySlug: v("pe-cat") || categories[0]?.slug || "t-shirts",
        subcategory: v("pe-subcat") || undefined,
        badge: v("pe-badge") || undefined,
        startingPriceLkr: Number(container.querySelector("#pe-price")?.value || 0),
        moq: parsedMoq || undefined,
        maxOrderQty: parsedMax || undefined,
        fabric: v("pe-fabric"),
        gsm: v("pe-gsm"),
        sizes: v("pe-sizes")
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        printMethods: v("pe-prints")
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        shortDescription: v("pe-short"),
        description: v("pe-desc"),
        imageUrl: primaryImg,
        imageAlt: v("pe-imageAlt") || title,
        featured: Boolean(container.querySelector("#pe-featured")?.checked),
        isVisible: Boolean(container.querySelector("#pe-visible")?.checked),
        colors: nextColors,
        galleryImages: gallery
      };
    }

    // Re-populate subcategory dropdown when Category changes
    container.querySelector("#pe-cat")?.addEventListener("change", () => {
      const draft = collectProductFields();
      draft.subcategory = "";
      renderProductEditor(draft);
    });

    // Quick "+ New Category" inline prompt right from product editor!
    container.querySelector("#pe-quick-add-cat")?.addEventListener("click", async () => {
      const name = window.prompt("Enter new Category Name (will also appear in Top Menu Bar):");
      if (!name || !name.trim()) return;
      const draft = collectProductFields();
      const cleanName = name.trim();
      const newSlug = slugify(cleanName);
      let existing = categories.find((c) => c.slug === newSlug);
      if (!existing) {
        existing = {
          id: makeId("cat"),
          name: cleanName,
          slug: newSlug,
          description: `Custom & ready-stock ${cleanName}.`,
          imageUrl: draft.imageUrl || "/images/tshirt-lk/cat-tshirts.jpg",
          imageAlt: cleanName,
          subcategories: [],
          displayOrder: categories.length + 1,
          isVisible: true
        };
        categories.push(existing);
        await saveCatalog(`Category "${cleanName}" created & added to Top Menu!`, { syncNav: true });
      }
      draft.categorySlug = existing.slug;
      draft.subcategory = "";
      renderProductEditor(draft);
    });

    // Quick "+ New Dropdown Item" inline prompt right from product editor!
    container.querySelector("#pe-quick-add-sub")?.addEventListener("click", async () => {
      const draft = collectProductFields();
      const catObj = categories.find((c) => c.slug === draft.categorySlug);
      if (!catObj) return;
      const subName = window.prompt(`Enter new Dropdown Subcategory under "${catObj.name}":`);
      if (!subName || !subName.trim()) return;
      const cleanSub = subName.trim();
      catObj.subcategories = Array.isArray(catObj.subcategories) ? catObj.subcategories : [];
      if (!catObj.subcategories.includes(cleanSub)) {
        catObj.subcategories.push(cleanSub);
        await saveCatalog(`Dropdown item "${cleanSub}" added to ${catObj.name}!`, { syncNav: true });
      }
      draft.subcategory = cleanSub;
      renderProductEditor(draft);
    });

    // Quick "Edit Category" inline prompt right from product editor
    container.querySelector("#pe-quick-edit-cat")?.addEventListener("click", async () => {
      const draft = collectProductFields();
      const catObj = categories.find((c) => c.slug === draft.categorySlug);
      if (!catObj) return;
      const nextName = window.prompt(`Rename category "${catObj.name}":`, catObj.name);
      if (!nextName || !nextName.trim() || nextName.trim() === catObj.name) return;
      const cleanName = nextName.trim();
      const oldSlug = catObj.slug;
      const newSlug = slugify(cleanName);
      catObj.name = cleanName;
      catObj.slug = newSlug;
      if (oldSlug !== newSlug) {
        products = products.map((p) => (p.categorySlug === oldSlug ? { ...p, categorySlug: newSlug } : p));
      }
      await saveCatalog(`Category renamed to "${cleanName}"!`, { syncNav: true });
      draft.categorySlug = newSlug;
      renderProductEditor(draft);
    });

    // Quick "Delete Category" inline right from product editor
    container.querySelector("#pe-quick-del-cat")?.addEventListener("click", async () => {
      const draft = collectProductFields();
      const catObj = categories.find((c) => c.slug === draft.categorySlug);
      if (!catObj) return;
      if (categories.length <= 1) {
        window.alert("At least one category must remain.");
        return;
      }
      if (!window.confirm(`Delete category "${catObj.name}"?`)) return;
      categories = categories.filter((c) => c.slug !== catObj.slug);
      const fallbackSlug = categories[0]?.slug || "t-shirts";
      products = products.map((p) => (p.categorySlug === catObj.slug ? { ...p, categorySlug: fallbackSlug } : p));
      await saveCatalog(`Category "${catObj.name}" deleted!`, { syncNav: true });
      draft.categorySlug = fallbackSlug;
      draft.subcategory = "";
      renderProductEditor(draft);
    });

    // Quick "Edit Style / Subcategory" inline right from product editor
    container.querySelector("#pe-quick-edit-sub")?.addEventListener("click", async () => {
      const draft = collectProductFields();
      const catObj = categories.find((c) => c.slug === draft.categorySlug);
      const currentSub = draft.subcategory;
      if (!catObj || !currentSub) {
        window.alert("Select a Style / Subcategory Filter first to edit it.");
        return;
      }
      const nextSub = window.prompt(`Rename style filter "${currentSub}":`, currentSub);
      if (!nextSub || !nextSub.trim() || nextSub.trim() === currentSub) return;
      const cleanSub = nextSub.trim();
      catObj.subcategories = (catObj.subcategories || []).map((s) => (s === currentSub ? cleanSub : s));
      products = products.map((p) =>
        p.categorySlug === catObj.slug && p.subcategory === currentSub ? { ...p, subcategory: cleanSub } : p
      );
      await saveCatalog(`Style filter renamed to "${cleanSub}"!`, { syncNav: true });
      draft.subcategory = cleanSub;
      renderProductEditor(draft);
    });

    // Quick "Delete Style / Subcategory" inline right from product editor
    container.querySelector("#pe-quick-del-sub")?.addEventListener("click", async () => {
      const draft = collectProductFields();
      const catObj = categories.find((c) => c.slug === draft.categorySlug);
      const currentSub = draft.subcategory;
      if (!catObj || !currentSub) {
        window.alert("Select a Style / Subcategory Filter first to delete it.");
        return;
      }
      if (!window.confirm(`Delete style filter "${currentSub}" from "${catObj.name}"?`)) return;
      catObj.subcategories = (catObj.subcategories || []).filter((s) => s !== currentSub);
      products = products.map((p) =>
        p.categorySlug === catObj.slug && p.subcategory === currentSub ? { ...p, subcategory: "" } : p
      );
      await saveCatalog(`Style filter "${currentSub}" deleted!`, { syncNav: true });
      draft.subcategory = "";
      renderProductEditor(draft);
    });

    container.querySelector("#pe-cancel")?.addEventListener("click", () => {
      editingProductId = null;
      render();
    });

    container.querySelector("#pe-add-color")?.addEventListener("click", () => {
      const draft = collectProductFields();
      draft.colors.push({ name: "New Colour", hex: "#004A99", imageUrl: "" });
      renderProductEditor(draft);
    });

    container.querySelectorAll("[data-preset-name]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const draft = collectProductFields();
        const pName = btn.getAttribute("data-preset-name");
        const pHex = btn.getAttribute("data-preset-hex");
        draft.colors.push({ name: pName, hex: pHex, imageUrl: "" });
        renderProductEditor(draft);
      });
    });

    container.querySelectorAll("[data-pcolor-up]").forEach((b) =>
      b.addEventListener("click", () => {
        const draft = collectProductFields();
        moveItem(draft.colors, Number(b.getAttribute("data-pcolor-up")), -1);
        renderProductEditor(draft);
      })
    );
    container.querySelectorAll("[data-pcolor-down]").forEach((b) =>
      b.addEventListener("click", () => {
        const draft = collectProductFields();
        moveItem(draft.colors, Number(b.getAttribute("data-pcolor-down")), 1);
        renderProductEditor(draft);
      })
    );
    container.querySelectorAll("[data-del-pcolor]").forEach((b) =>
      b.addEventListener("click", () => {
        const draft = collectProductFields();
        draft.colors.splice(Number(b.getAttribute("data-del-pcolor")), 1);
        renderProductEditor(draft);
      })
    );

    container.querySelector("#pe-add-gallery")?.addEventListener("click", () => {
      const draft = collectProductFields();
      ctx.openMediaPickerModal({
        onSelect: (asset) => {
          if (asset?.url && !draft.galleryImages.includes(asset.url)) {
            draft.galleryImages.push(asset.url);
          }
          renderProductEditor(draft);
        }
      });
    });

    container.querySelectorAll("[data-del-gal]").forEach((b) =>
      b.addEventListener("click", () => {
        const draft = collectProductFields();
        draft.galleryImages.splice(Number(b.getAttribute("data-del-gal")), 1);
        renderProductEditor(draft);
      })
    );

    const doSaveProduct = async () => {
      const nextProd = collectProductFields();
      if (!nextProd.title) {
        ctx.showToast("Please enter a T-Shirt / Product Title.", "error");
        return;
      }
      if (
        nextProd.moq &&
        nextProd.maxOrderQty &&
        Number(nextProd.maxOrderQty) < Number(nextProd.moq)
      ) {
        ctx.showToast("Maximum Order Qty cannot be smaller than Minimum Order Qty.", "error");
        return;
      }
      const idx = products.findIndex((p) => p.id === nextProd.id);
      if (idx >= 0) products[idx] = nextProd;
      else products.unshift(nextProd);
      try {
        await saveCatalog(`Product "${nextProd.title}" saved & published!`);
        editingProductId = null;
        render();
      } catch (err) {
        ctx.showToast(err?.message || "Failed to save product.", "error");
      }
    };

    container.querySelector("#pe-save-top")?.addEventListener("click", doSaveProduct);
    container.querySelector("#pe-save-bottom")?.addEventListener("click", doSaveProduct);

    container.querySelector("#pe-delete")?.addEventListener("click", async () => {
      if (!window.confirm(`Delete product "${prod.title}"?`)) return;
      products = products.filter((p) => p.id !== prod.id);
      try {
        await saveCatalog("Product deleted.");
        editingProductId = null;
        render();
      } catch (err) {
        ctx.showToast(err?.message || "Delete failed.", "error");
      }
    });
  }

  // -------------------------------------------------------------------------
  // CATEGORY & MENU DROPDOWN EDITOR (Visual Subcategory Rows!)
  // -------------------------------------------------------------------------
  function renderCategoryEditor(cat) {
    const subs = Array.isArray(cat.subcategories) ? [...cat.subcategories] : [];

    container.innerHTML = `
      <div class="admin-panel">
        <div class="admin-panel__head">
          <h2>${cat.id ? `✏️ Edit Category &amp; Style Filters: ${escapeHtml(cat.name)}` : "➕ Add New Category"}</h2>
          <div style="display:flex;gap:8px;">
            <button type="button" id="ce-cancel" class="btn btn-subtle btn-sm">← Back to Categories</button>
            <button type="button" id="ce-save-top" class="btn btn-primary btn-sm">Save Category</button>
          </div>
        </div>

        <div class="ts-alert ts-alert--info" style="margin-bottom:16px;">
          <strong>✓ Auto-Linked Everywhere:</strong> Saving here automatically updates the <strong>Top Menu Bar</strong> (for new custom categories), <strong>Home Carousel</strong>, <strong>Shop Page &amp; Style Filter Pills</strong>, <strong>Quote Form</strong> &amp; <strong>Footer</strong>!
        </div>

        <div class="admin-grid-2">
          <div class="ts-field">
            <label class="ts-label" for="ce-name">Category Name *</label>
            <input class="ts-input" id="ce-name" value="${escapeHtml(cat.name || "")}" placeholder="e.g. Polo Shirts, Oversized Tees, Jackets" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="ce-order">Display Position Order (1 = First)</label>
            <input class="ts-input font-mono" type="number" id="ce-order" value="${escapeHtml(cat.displayOrder ?? categories.length + 1)}" />
          </div>
          <div class="ts-field" style="grid-column:1/-1;">
            ${ctx.renderMediaPickerField({ id: "ce-imageUrl", label: "Category Photo (Shown on Home Carousel & Shop Banner)", value: cat.imageUrl || "" })}
          </div>
          <div class="ts-field" style="grid-column:1/-1;">
            <label class="ts-label" for="ce-desc">Short Category Description (Optional)</label>
            <textarea class="ts-textarea" style="min-height:66px;" id="ce-desc">${escapeHtml(cat.description || "")}</textarea>
          </div>
        </div>

        <!-- Visual Style Filter Subcategories Manager -->
        <div style="margin-top:20px;padding-top:16px;border-top:2px solid var(--border-subtle);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <div>
              <h3 style="margin:0;font-family:var(--font-display);">🏷️ Shop Style Filter Pills (${subs.length})</h3>
              <p class="text-muted" style="margin:2px 0 0;font-size:0.8rem;">These appear as quick filter buttons on the Shop page when viewing "${escapeHtml(cat.name || "this category")}".</p>
            </div>
            <button type="button" id="ce-add-sub" class="btn btn-outline-navy btn-sm">+ Add Style Filter</button>
          </div>

          ${
            subs.length === 0
              ? `<p class="text-muted" style="padding:12px;text-align:center;border:1px dashed var(--border-subtle);border-radius:var(--radius-sm);">No style filters yet. Click "+ Add Style Filter" to add styles (e.g. Crew Neck, Oversized, V-Neck).</p>`
              : subs
                  .map(
                    (subLabel, sIdx) => `
                    <div data-csub-idx="${sIdx}" style="display:flex;gap:8px;align-items:center;margin-bottom:8px;">
                      <span class="font-mono text-muted" style="width:26px;font-size:0.8rem;">#${sIdx + 1}</span>
                      <input class="ts-input" style="flex:1;min-height:38px;" data-csf="label" value="${escapeHtml(subLabel)}" placeholder="e.g. Single Jersey Crew Neck" />
                      <button type="button" class="btn btn-subtle btn-sm" data-csub-up="${sIdx}">↑</button>
                      <button type="button" class="btn btn-subtle btn-sm" data-csub-down="${sIdx}">↓</button>
                      <button type="button" class="btn btn-danger btn-sm" data-csub-del="${sIdx}">✕</button>
                    </div>`
                  )
                  .join("")
          }
        </div>

        <details style="margin-top:16px;">
          <summary style="cursor:pointer;font-size:0.82rem;font-weight:700;color:var(--text-muted);">Advanced URL Slug &amp; SEO (Optional — auto-generated)</summary>
          <div class="admin-grid-2" style="margin-top:10px;">
            <div class="ts-field"><label class="ts-label" for="ce-slug">URL Slug</label><input class="ts-input font-mono" id="ce-slug" value="${escapeHtml(cat.slug || "")}" placeholder="auto-generated" /></div>
            <div class="ts-field"><label class="ts-label" for="ce-imageAlt">Photo Alt Text</label><input class="ts-input" id="ce-imageAlt" value="${escapeHtml(cat.imageAlt || "")}" /></div>
            <div class="ts-field"><label class="ts-label" for="ce-seoTitle">SEO Title</label><input class="ts-input" id="ce-seoTitle" value="${escapeHtml(cat.seoTitle || "")}" /></div>
            <div class="ts-field"><label class="ts-label" for="ce-seoDesc">SEO Description</label><input class="ts-input" id="ce-seoDesc" value="${escapeHtml(cat.seoDescription || "")}" /></div>
          </div>
        </details>

        <div style="margin-top:22px;display:flex;justify-content:space-between;gap:12px;">
          ${cat.id ? `<button type="button" id="ce-delete" class="btn btn-danger btn-sm">Delete Category</button>` : `<span></span>`}
          <button type="button" id="ce-save" class="btn btn-primary btn-lg">Save Category &amp; Update Menu</button>
        </div>
      </div>
    `;

    ctx.bindMediaPickerButtons(container);

    function collectCategoryDraft() {
      const v = (id) => container.querySelector(`#${id}`)?.value?.trim() || "";
      const name = v("ce-name");
      const nextSubs = Array.from(container.querySelectorAll("[data-csub-idx]"))
        .map((row) => row.querySelector("[data-csf='label']")?.value?.trim() || "")
        .filter(Boolean);
      return {
        ...cat,
        name,
        slug: v("ce-slug") || slugify(name || "category"),
        description: v("ce-desc"),
        imageUrl: v("ce-imageUrl"),
        imageAlt: v("ce-imageAlt") || name,
        subcategories: nextSubs,
        displayOrder: Number(container.querySelector("#ce-order")?.value || 1),
        seoTitle: v("ce-seoTitle"),
        seoDescription: v("ce-seoDesc"),
        isVisible: cat.isVisible !== false
      };
    }

    container.querySelector("#ce-cancel")?.addEventListener("click", () => {
      editingCategoryId = null;
      render();
    });

    container.querySelector("#ce-add-sub")?.addEventListener("click", () => {
      const draft = collectCategoryDraft();
      draft.subcategories.push("");
      // Keep blank row visible for typing
      cat = draft;
      renderCategoryEditor({ ...draft, subcategories: [...draft.subcategories] });
      const inputs = container.querySelectorAll("[data-csf='label']");
      inputs[inputs.length - 1]?.focus();
    });

    container.querySelectorAll("[data-csub-up]").forEach((b) =>
      b.addEventListener("click", () => {
        const draft = collectCategoryDraft();
        moveItem(draft.subcategories, Number(b.getAttribute("data-csub-up")), -1);
        renderCategoryEditor(draft);
      })
    );
    container.querySelectorAll("[data-csub-down]").forEach((b) =>
      b.addEventListener("click", () => {
        const draft = collectCategoryDraft();
        moveItem(draft.subcategories, Number(b.getAttribute("data-csub-down")), 1);
        renderCategoryEditor(draft);
      })
    );
    container.querySelectorAll("[data-csub-del]").forEach((b) =>
      b.addEventListener("click", () => {
        const allRows = Array.from(container.querySelectorAll("[data-csub-idx]")).map(
          (row) => row.querySelector("[data-csf='label']")?.value ?? ""
        );
        allRows.splice(Number(b.getAttribute("data-csub-del")), 1);
        const draft = collectCategoryDraft();
        draft.subcategories = allRows;
        renderCategoryEditor(draft);
      })
    );

    const doSaveCategory = async () => {
      const nextCat = collectCategoryDraft();
      if (!nextCat.name) {
        ctx.showToast("Category name is required.", "error");
        return;
      }
      nextCat.id = cat.id || makeId("cat");
      nextCat.slug = nextCat.slug || slugify(nextCat.name);

      // If category slug changed, update products belonging to old slug automatically!
      if (cat.slug && cat.slug !== nextCat.slug) {
        products = products.map((p) =>
          p.categorySlug === cat.slug ? { ...p, categorySlug: nextCat.slug } : p
        );
      }

      const idx = categories.findIndex((c) => c.id === nextCat.id);
      if (idx >= 0) categories[idx] = nextCat;
      else categories.push(nextCat);

      try {
        await saveCatalog(`Category "${nextCat.name}" & Menu Dropdowns saved!`, { syncNav: true });
        editingCategoryId = null;
        render();
      } catch (err) {
        ctx.showToast(err?.message || "Failed to save category.", "error");
      }
    };

    container.querySelector("#ce-save")?.addEventListener("click", doSaveCategory);
    container.querySelector("#ce-save-top")?.addEventListener("click", doSaveCategory);

    container.querySelector("#ce-delete")?.addEventListener("click", async () => {
      if (!window.confirm(`Delete category "${cat.name}" from store & top menu?`)) return;
      categories = categories.filter((c) => c.id !== cat.id);
      try {
        await saveCatalog("Category deleted from store & menu.", { syncNav: true });
        editingCategoryId = null;
        render();
      } catch (err) {
        ctx.showToast(err?.message || "Delete failed.", "error");
      }
    });
  }

  // -------------------------------------------------------------------------
  // MAIN CATALOG LIST VIEW (Products & Categories Tabs)
  // -------------------------------------------------------------------------
  function render() {
    if (editingProductId === "__new__") {
      renderProductEditor({
        id: "",
        title: "",
        slug: "",
        categorySlug: catFilter || categories[0]?.slug || "t-shirts",
        subcategory: "",
        startingPriceLkr: 1650,
        moq: undefined,
        maxOrderQty: undefined,
        sizes: ["XS", "S", "M", "L", "XL", "XXL"],
        printMethods: ["Screen Printing", "DTF Printing", "Embroidery"],
        colors: [{ name: "Midnight Navy", hex: "#0F1D3A", imageUrl: "" }],
        galleryImages: [],
        featured: true,
        isVisible: true
      });
      return;
    }
    if (editingProductId) {
      const found = products.find((p) => p.id === editingProductId);
      if (found) {
        renderProductEditor(structuredClone(found));
        return;
      }
    }
    if (editingCategoryId === "__new__") {
      renderCategoryEditor({
        id: "",
        name: "",
        slug: "",
        imageUrl: "/images/tshirt-lk/cat-tshirts.jpg",
        subcategories: [""],
        displayOrder: categories.length + 1
      });
      return;
    }
    if (editingCategoryId) {
      const found = categories.find((c) => c.id === editingCategoryId);
      if (found) {
        renderCategoryEditor(structuredClone(found));
        return;
      }
    }

    const filteredProducts = products.filter((p) => {
      if (catFilter && p.categorySlug !== catFilter) return false;
      if (searchQ) {
        const needle = searchQ.toLowerCase();
        return `${p.title} ${p.slug} ${p.subcategory || ""} ${p.fabric || ""} ${p.gsm || ""}`
          .toLowerCase()
          .includes(needle);
      }
      return true;
    });

    const sortedCategories = [...categories].sort(
      (a, b) => (Number(a.displayOrder) || 99) - (Number(b.displayOrder) || 99)
    );

    container.innerHTML = `
      <div class="admin-subtabs">
        <button type="button" class="admin-subtab ${subtab === "products" ? "is-active" : ""}" data-cat-tab="products">👕 T-Shirts &amp; Products (${products.length})</button>
        <button type="button" class="admin-subtab ${subtab === "categories" ? "is-active" : ""}" data-cat-tab="categories">📂 Categories &amp; Style Filters (${categories.length})</button>
      </div>

      ${
        subtab === "products"
          ? `
          <div class="admin-panel">
            <div class="admin-panel__head">
              <div>
                <h2 style="margin:0;">👕 T-Shirts &amp; Products (${filteredProducts.length})</h2>
                <p class="text-muted" style="margin:3px 0 0;font-size:0.82rem;">Click <strong>Edit</strong> on any existing product to update its details/colours, or click <strong>+ Add New T-Shirt</strong>.</p>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" id="cat-goto-cats" class="btn btn-outline-navy btn-sm">📂 Edit Categories &amp; Dropdowns</button>
                <button type="button" id="cat-add-prod" class="btn btn-primary btn-sm">+ Add New T-Shirt</button>
              </div>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px;">
              <input type="search" id="cat-search" class="ts-input" style="flex:1;min-width:180px;min-height:40px;" value="${escapeHtml(searchQ)}" placeholder="Search T-shirts, polos, caps..." />
              <select id="cat-filter-sel" class="ts-select" style="width:auto;min-height:40px;">
                <option value="">All Categories</option>
                ${sortedCategories
                  .map(
                    (c) =>
                      `<option value="${escapeHtml(c.slug)}" ${catFilter === c.slug ? "selected" : ""}>${escapeHtml(c.name)}</option>`
                  )
                  .join("")}
              </select>
            </div>

            <div class="ts-table-wrap">
              <table class="ts-table">
                <thead>
                  <tr>
                    <th>T-Shirt / Product</th>
                    <th>Category &amp; Dropdown</th>
                    <th>Price</th>
                    <th>Order Limits</th>
                    <th>Colours</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${filteredProducts
                    .map((p) => {
                      const catName =
                        categories.find((c) => c.slug === p.categorySlug)?.name || p.categorySlug;
                      const coverImg = p.colors?.[0]?.imageUrl || p.imageUrl || "";
                      const limits = [
                        Number(p.moq) > 0 ? `Min ${p.moq}` : "",
                        Number(p.maxOrderQty) > 0 ? `Max ${p.maxOrderQty}` : ""
                      ]
                        .filter(Boolean)
                        .join(" · ");
                      return `
                        <tr>
                          <td>
                            <div style="display:flex;align-items:center;gap:10px;">
                              <img src="${escapeHtml(resolveAssetUrl(coverImg))}" alt="" style="width:46px;height:52px;object-fit:cover;border-radius:6px;background:var(--bb-ice);flex-shrink:0;" />
                              <div>
                                <strong>${escapeHtml(p.title)}</strong><br/>
                                <span class="text-muted" style="font-size:0.75rem;">
                                  ${escapeHtml(p.gsm || "")} ${p.featured ? "· ★ Featured" : ""} ${p.isVisible === false ? "· (Hidden)" : ""}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td style="font-size:0.82rem;">
                            <strong>${escapeHtml(catName)}</strong>
                            ${p.subcategory ? `<br/><span class="text-muted">↳ ${escapeHtml(p.subcategory)}</span>` : ""}
                          </td>
                          <td class="font-mono" style="font-weight:700;">${escapeHtml(formatLkr(p.startingPriceLkr, symbol))}</td>
                          <td class="font-mono" style="font-size:0.78rem;">${escapeHtml(limits || "Optional (1+)")}</td>
                          <td>
                            <div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;max-width:130px;">
                              ${(p.colors || [])
                                .slice(0, 6)
                                .map(
                                  (c) =>
                                    `<span title="${escapeHtml(c.name)}" style="width:14px;height:14px;border-radius:999px;background:${escapeHtml(c.hex || "#06142B")};border:1px solid rgba(0,0,0,0.25);display:inline-block;"></span>`
                                )
                                .join("")}
                              <span class="font-mono text-muted" style="font-size:0.75rem;">(${(p.colors || []).length})</span>
                            </div>
                          </td>
                          <td style="white-space:nowrap;">
                            <div style="display:flex;gap:6px;">
                              <button type="button" class="btn btn-primary btn-sm" data-edit-prod="${escapeHtml(p.id)}">Edit</button>
                              <button type="button" class="btn btn-subtle btn-sm" data-dup-prod="${escapeHtml(p.id)}" title="Duplicate product">Copy</button>
                              <button type="button" class="btn btn-danger btn-sm" data-del-prod="${escapeHtml(p.id)}" title="Delete product">✕</button>
                            </div>
                          </td>
                        </tr>`;
                    })
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>`
          : `
          <div class="admin-panel">
            <div class="admin-panel__head">
              <div>
                <h2 style="margin:0;">📂 Categories &amp; Shop Style Filters (${sortedCategories.length})</h2>
                <p class="text-muted" style="margin:4px 0 0;font-size:0.82rem;">✓ Auto-linked: Adding, editing, or reordering here automatically updates the <strong>Home Carousel</strong>, <strong>Shop Page &amp; Style Filter Pills</strong>, <strong>Quote Form</strong>, <strong>Footer</strong> &amp; <strong>Top Menu</strong> (for new custom categories)!</p>
              </div>
              <button type="button" id="cat-add-cat" class="btn btn-primary btn-sm">+ Add New Category</button>
            </div>
            <div class="ts-table-wrap">
              <table class="ts-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Category</th>
                    <th>Shop Style Filter Pills</th>
                    <th>Products</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${sortedCategories
                    .map((c, sIdx) => {
                      const prodCount = products.filter((p) => p.categorySlug === c.slug).length;
                      return `
                        <tr>
                          <td style="white-space:nowrap;">
                            <div style="display:flex;align-items:center;gap:4px;">
                              <span class="font-mono" style="width:20px;">${sIdx + 1}</span>
                              <button type="button" class="btn btn-subtle btn-sm" style="padding:2px 7px;min-height:28px;" data-cat-up="${sIdx}">↑</button>
                              <button type="button" class="btn btn-subtle btn-sm" style="padding:2px 7px;min-height:28px;" data-cat-down="${sIdx}">↓</button>
                            </div>
                          </td>
                          <td>
                            <div style="display:flex;align-items:center;gap:10px;">
                              <img src="${escapeHtml(resolveAssetUrl(c.imageUrl))}" alt="" style="width:44px;height:36px;object-fit:cover;border-radius:6px;background:var(--bb-ice);" />
                              <strong>${escapeHtml(c.name)}</strong>
                            </div>
                          </td>
                          <td style="font-size:0.82rem;">
                            ${
                              (c.subcategories || []).length > 0
                                ? escapeHtml(c.subcategories.join(" · "))
                                : `<span class="text-muted">No dropdown items (click Edit to add)</span>`
                            }
                          </td>
                          <td class="font-mono">${prodCount}</td>
                          <td style="white-space:nowrap;">
                            <div style="display:flex;gap:6px;">
                              <button type="button" class="btn btn-primary btn-sm" data-edit-cat="${escapeHtml(c.id)}">Edit &amp; Dropdowns</button>
                              <button type="button" class="btn btn-danger btn-sm" data-quick-del-cat="${escapeHtml(c.id)}">✕</button>
                            </div>
                          </td>
                        </tr>`;
                    })
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>`
      }
    `;

    container.querySelectorAll("[data-cat-tab]").forEach((b) =>
      b.addEventListener("click", () => {
        subtab = b.getAttribute("data-cat-tab");
        render();
      })
    );
    container.querySelector("#cat-goto-cats")?.addEventListener("click", () => {
      subtab = "categories";
      render();
    });
    container.querySelector("#cat-add-prod")?.addEventListener("click", () => {
      editingProductId = "__new__";
      render();
    });
    container.querySelectorAll("[data-edit-prod]").forEach((b) =>
      b.addEventListener("click", () => {
        editingProductId = b.getAttribute("data-edit-prod");
        render();
      })
    );
    container.querySelectorAll("[data-dup-prod]").forEach((b) =>
      b.addEventListener("click", async () => {
        const orig = products.find((p) => p.id === b.getAttribute("data-dup-prod"));
        if (!orig) return;
        const copy = structuredClone(orig);
        copy.id = makeId("prod");
        copy.title = `${orig.title} (Copy)`;
        copy.slug = `${orig.slug}-copy-${Math.floor(100 + Math.random() * 900)}`;
        products.unshift(copy);
        await saveCatalog(`Duplicated "${orig.title}" — you can edit it now!`);
        editingProductId = copy.id;
        render();
      })
    );
    container.querySelectorAll("[data-del-prod]").forEach((b) =>
      b.addEventListener("click", async () => {
        const orig = products.find((p) => p.id === b.getAttribute("data-del-prod"));
        if (!orig || !window.confirm(`Delete product "${orig.title}"?`)) return;
        products = products.filter((p) => p.id !== orig.id);
        await saveCatalog(`Deleted "${orig.title}".`);
        render();
      })
    );

    container.querySelector("#cat-add-cat")?.addEventListener("click", () => {
      editingCategoryId = "__new__";
      render();
    });
    container.querySelectorAll("[data-edit-cat]").forEach((b) =>
      b.addEventListener("click", () => {
        editingCategoryId = b.getAttribute("data-edit-cat");
        render();
      })
    );
    container.querySelectorAll("[data-cat-up]").forEach((b) =>
      b.addEventListener("click", async () => {
        const idx = Number(b.getAttribute("data-cat-up"));
        moveItem(sortedCategories, idx, -1);
        sortedCategories.forEach((c, i) => {
          c.displayOrder = i + 1;
        });
        categories = sortedCategories;
        await saveCatalog("Menu category order updated!", { syncNav: true });
        render();
      })
    );
    container.querySelectorAll("[data-cat-down]").forEach((b) =>
      b.addEventListener("click", async () => {
        const idx = Number(b.getAttribute("data-cat-down"));
        moveItem(sortedCategories, idx, 1);
        sortedCategories.forEach((c, i) => {
          c.displayOrder = i + 1;
        });
        categories = sortedCategories;
        await saveCatalog("Menu category order updated!", { syncNav: true });
        render();
      })
    );
    container.querySelectorAll("[data-quick-del-cat]").forEach((b) =>
      b.addEventListener("click", async () => {
        const found = categories.find((c) => c.id === b.getAttribute("data-quick-del-cat"));
        if (!found || !window.confirm(`Delete category "${found.name}" from store & top menu?`)) return;
        categories = categories.filter((c) => c.id !== found.id);
        await saveCatalog(`Deleted category "${found.name}".`, { syncNav: true });
        render();
      })
    );

    container.querySelector("#cat-search")?.addEventListener("input", (e) => {
      searchQ = e.target.value;
      render();
      const el = container.querySelector("#cat-search");
      el?.focus();
      el?.setSelectionRange(searchQ.length, searchQ.length);
    });
    container.querySelector("#cat-filter-sel")?.addEventListener("change", (e) => {
      catFilter = e.target.value;
      render();
    });
  }

  render();
}
