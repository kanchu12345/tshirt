/**
 * Thread & Stitch Admin — #catalog Tab
 * Full Products CRUD (including per-color name + hex + per-color imageUrl picker & gallery)
 * + Full Categories CRUD.
 */

import { formatLkr, makeId, slugify } from "../format.js";
import { resolveAssetUrl } from "../path-utils.js";
import { escapeHtml } from "../store.js";

export async function renderAdminCatalog(container, ctx) {
  let categories = structuredClone(ctx.cms?.categories || []);
  let products = structuredClone(ctx.cms?.products || []);
  let subtab = "products";
  let editingProductId = null;
  let editingCategoryId = null;
  let searchQ = "";
  let catFilter = "";

  const symbol = ctx.cms?.siteSettings?.currencySymbol || "Rs.";

  async function saveCatalog(message) {
    await ctx.saveSection("catalog", { categories, products }, message);
  }

  function renderProductEditor(prod) {
    const colors = Array.isArray(prod.colors) ? prod.colors : [];
    const gallery = Array.isArray(prod.galleryImages) ? prod.galleryImages : [];

    container.innerHTML = `
      <div class="admin-panel">
        <div class="admin-panel__head">
          <h2>${prod.id ? `Edit Product: ${escapeHtml(prod.title)}` : "Create New Product"}</h2>
          <div style="display:flex;gap:8px;">
            <button type="button" id="pe-cancel" class="btn btn-subtle btn-sm">← Back to Products</button>
            <button type="button" id="pe-save-top" class="btn btn-primary btn-sm">Save Product</button>
          </div>
        </div>

        <div class="admin-grid-2">
          <div class="ts-field"><label class="ts-label" for="pe-title">Product Title *</label><input class="ts-input" id="pe-title" value="${escapeHtml(prod.title || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="pe-slug">URL Slug</label><input class="ts-input font-mono" id="pe-slug" value="${escapeHtml(prod.slug || "")}" /></div>

          <div class="ts-field">
            <label class="ts-label" for="pe-cat">Category</label>
            <select class="ts-select" id="pe-cat">
              ${categories.map((c) => `<option value="${escapeHtml(c.slug)}" ${prod.categorySlug === c.slug ? "selected" : ""}>${escapeHtml(c.name)}</option>`).join("")}
            </select>
          </div>
          <div class="ts-field"><label class="ts-label" for="pe-badge">Badge (Optional)</label><input class="ts-input" id="pe-badge" value="${escapeHtml(prod.badge || "")}" placeholder="e.g. Best Seller, Corporate Pick" /></div>

          <div class="ts-field"><label class="ts-label" for="pe-price">Starting Price (LKR)</label><input class="ts-input font-mono" type="number" id="pe-price" value="${escapeHtml(prod.startingPriceLkr ?? 1650)}" /></div>
          <div class="ts-field"><label class="ts-label" for="pe-moq">Minimum Order Qty (MOQ)</label><input class="ts-input font-mono" type="number" id="pe-moq" value="${escapeHtml(prod.moq ?? 20)}" /></div>

          <div class="ts-field"><label class="ts-label" for="pe-fabric">Fabric Composition</label><input class="ts-input" id="pe-fabric" value="${escapeHtml(prod.fabric || "")}" /></div>
          <div class="ts-field"><label class="ts-label" for="pe-gsm">Weight / GSM</label><input class="ts-input font-mono" id="pe-gsm" value="${escapeHtml(prod.gsm || "")}" placeholder="e.g. 220 GSM" /></div>

          <div class="ts-field"><label class="ts-label" for="pe-sizes">Sizes (comma-separated)</label><input class="ts-input font-mono" id="pe-sizes" value="${escapeHtml((prod.sizes || ["XS", "S", "M", "L", "XL", "XXL"]).join(", "))}" /></div>
          <div class="ts-field"><label class="ts-label" for="pe-prints">Print Methods (comma-separated)</label><input class="ts-input" id="pe-prints" value="${escapeHtml((prod.printMethods || []).join(", "))}" placeholder="Screen Printing, DTF Printing, Embroidery" /></div>

          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="pe-short">Short Description</label><textarea class="ts-textarea" style="min-height:68px;" id="pe-short">${escapeHtml(prod.shortDescription || "")}</textarea></div>
          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="pe-desc">Full Description</label><textarea class="ts-textarea" id="pe-desc">${escapeHtml(prod.description || "")}</textarea></div>

          ${ctx.renderMediaPickerField({ id: "pe-imageUrl", label: "Primary Cover Image", value: prod.imageUrl || "" })}
          <div class="ts-field"><label class="ts-label" for="pe-imageAlt">Primary Image Alt Text</label><input class="ts-input" id="pe-imageAlt" value="${escapeHtml(prod.imageAlt || "")}" /></div>
        </div>

        <div style="display:flex;gap:20px;margin:16px 0;">
          <label style="display:inline-flex;align-items:center;gap:8px;font-weight:700;cursor:pointer;">
            <input type="checkbox" id="pe-featured" ${prod.featured ? "checked" : ""} /> Featured on Homepage
          </label>
          <label style="display:inline-flex;align-items:center;gap:8px;font-weight:700;cursor:pointer;">
            <input type="checkbox" id="pe-visible" ${prod.isVisible !== false ? "checked" : ""} /> Visible on Storefront
          </label>
        </div>

        <!-- Per-Color Swatches with Per-Color Image Picker -->
        <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border-subtle);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <h3 style="margin:0;font-family:var(--font-display);">Color Variations (${colors.length}) — Interactive Swatch Image Switching</h3>
            <button type="button" id="pe-add-color" class="btn btn-outline-navy btn-sm">+ Add Color Swatch</button>
          </div>
          ${colors
            .map(
              (c, idx) => `
              <div class="admin-item-card" data-pcolor-idx="${idx}" style="padding:12px;">
                <div class="admin-grid-3" style="align-items:end;">
                  <div class="ts-field"><label class="ts-label">Color Name</label><input class="ts-input" data-cf="name" value="${escapeHtml(c.name || "")}" placeholder="e.g. Midnight Navy" /></div>
                  <div class="ts-field">
                    <label class="ts-label">Hex Color</label>
                    <div style="display:flex;gap:6px;align-items:center;">
                      <input type="color" data-cf="hexPicker" value="${escapeHtml(/^#[0-9a-f]{6}$/i.test(c.hex || "") ? c.hex : "#06142B")}" style="width:42px;height:42px;border:1px solid var(--border-subtle);border-radius:var(--radius-sm);" />
                      <input class="ts-input font-mono" data-cf="hex" value="${escapeHtml(c.hex || "#06142B")}" />
                    </div>
                  </div>
                  <div style="display:flex;justify-content:flex-end;">
                    <button type="button" class="btn btn-danger btn-sm" data-del-pcolor="${idx}">Remove Color</button>
                  </div>
                </div>
                <div style="margin-top:10px;">
                  ${ctx.renderMediaPickerField({ id: `pe-color-img-${idx}`, label: `Color Image URL (${c.name || "Optional"})`, value: c.imageUrl || "" })}
                </div>
              </div>`
            )
            .join("")}
        </div>

        <!-- Gallery Images -->
        <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border-subtle);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <h3 style="margin:0;font-family:var(--font-display);">Gallery Images (${gallery.length})</h3>
            <button type="button" id="pe-add-gallery" class="btn btn-outline-navy btn-sm">+ Pick / Add Gallery Image</button>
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

        <div style="margin-top:24px;display:flex;justify-content:space-between;gap:12px;">
          <button type="button" id="pe-delete" class="btn btn-danger btn-sm">Delete Product</button>
          <button type="button" id="pe-save-bottom" class="btn btn-primary btn-lg">Save &amp; Publish Product</button>
        </div>
      </div>
    `;

    ctx.bindMediaPickerButtons(container);

    // Keep color picker & hex text input synced
    container.querySelectorAll("[data-pcolor-idx]").forEach((card) => {
      const picker = card.querySelector("[data-cf='hexPicker']");
      const hexInput = card.querySelector("[data-cf='hex']");
      picker?.addEventListener("input", () => {
        if (hexInput) hexInput.value = picker.value;
      });
    });

    function collectProductFields() {
      const v = (id) => container.querySelector(`#${id}`)?.value?.trim() || "";
      const title = v("pe-title");
      const slug = v("pe-slug") || slugify(title);
      const nextColors = Array.from(container.querySelectorAll("[data-pcolor-idx]")).map((card, i) => {
        const imgVal = card.querySelector(`#pe-color-img-${i}`)?.value?.trim() || "";
        return {
          name: card.querySelector("[data-cf='name']")?.value?.trim() || "Color",
          hex: card.querySelector("[data-cf='hex']")?.value?.trim() || "#06142B",
          ...(imgVal ? { imageUrl: imgVal } : {})
        };
      });

      return {
        ...prod,
        id: prod.id || makeId("prod"),
        title,
        slug,
        categorySlug: v("pe-cat"),
        badge: v("pe-badge") || undefined,
        startingPriceLkr: Number(container.querySelector("#pe-price")?.value || 0),
        moq: Number(container.querySelector("#pe-moq")?.value || 15),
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
        imageUrl: v("pe-imageUrl"),
        imageAlt: v("pe-imageAlt"),
        featured: Boolean(container.querySelector("#pe-featured")?.checked),
        isVisible: Boolean(container.querySelector("#pe-visible")?.checked),
        colors: nextColors,
        galleryImages: gallery
      };
    }

    container.querySelector("#pe-cancel")?.addEventListener("click", () => {
      editingProductId = null;
      render();
    });

    container.querySelector("#pe-add-color")?.addEventListener("click", () => {
      const draft = collectProductFields();
      draft.colors.push({ name: "New Color", hex: "#004A99", imageUrl: "" });
      renderProductEditor(draft);
    });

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
        ctx.showToast("Product title is required.", "error");
        return;
      }
      const idx = products.findIndex((p) => p.id === nextProd.id);
      if (idx >= 0) products[idx] = nextProd;
      else products.unshift(nextProd);
      try {
        await saveCatalog(`Product "${nextProd.title}" saved!`);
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

  function renderCategoryEditor(cat) {
    container.innerHTML = `
      <div class="admin-panel">
        <div class="admin-panel__head">
          <h2>${cat.id ? `Edit Category: ${escapeHtml(cat.name)}` : "Add New T-Shirt / Product Category"}</h2>
          <button type="button" id="ce-cancel" class="btn btn-subtle btn-sm">← Back to Categories</button>
        </div>
        <div class="ts-alert ts-alert--info" style="margin-bottom:16px;">
          <strong>✓ Auto-Linked Everywhere:</strong> Saving here automatically updates the <strong>Top Menu Bar</strong>, <strong>Dropdown Subcategories</strong>, <strong>Home Carousel</strong>, <strong>Shop Page</strong>, <strong>Quote Form</strong> &amp; <strong>Footer</strong>!
        </div>
        <div class="admin-grid-2">
          <div class="ts-field"><label class="ts-label" for="ce-name">Category Name * (Shown in Top Menu Bar)</label><input class="ts-input" id="ce-name" value="${escapeHtml(cat.name || "")}" placeholder="e.g. Polo Shirts" /></div>
          <div class="ts-field"><label class="ts-label" for="ce-subs">Dropdown Subcategories (comma-separated)</label><input class="ts-input" id="ce-subs" value="${escapeHtml((cat.subcategories || []).join(", "))}" placeholder="e.g. Cotton Pique, Dry-Fit Polo, Tipping Polo" /></div>
          ${ctx.renderMediaPickerField({ id: "ce-imageUrl", label: "Category Photo", value: cat.imageUrl || "" })}
          <div class="ts-field"><label class="ts-label" for="ce-order">Menu Order (1 = First)</label><input class="ts-input font-mono" type="number" id="ce-order" value="${escapeHtml(cat.displayOrder ?? categories.length + 1)}" /></div>
          <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label" for="ce-desc">Short Description</label><textarea class="ts-textarea" style="min-height:70px;" id="ce-desc">${escapeHtml(cat.description || "")}</textarea></div>
        </div>
        <details style="margin-top:14px;">
          <summary style="cursor:pointer;font-size:0.82rem;font-weight:700;color:var(--text-muted);">Advanced URL Slug &amp; SEO (Optional — auto-generated)</summary>
          <div class="admin-grid-2" style="margin-top:10px;">
            <div class="ts-field"><label class="ts-label" for="ce-slug">URL Slug</label><input class="ts-input font-mono" id="ce-slug" value="${escapeHtml(cat.slug || "")}" placeholder="auto-generated" /></div>
            <div class="ts-field"><label class="ts-label" for="ce-imageAlt">Photo Alt Text</label><input class="ts-input" id="ce-imageAlt" value="${escapeHtml(cat.imageAlt || "")}" /></div>
            <div class="ts-field"><label class="ts-label" for="ce-seoTitle">SEO Title</label><input class="ts-input" id="ce-seoTitle" value="${escapeHtml(cat.seoTitle || "")}" /></div>
            <div class="ts-field"><label class="ts-label" for="ce-seoDesc">SEO Description</label><input class="ts-input" id="ce-seoDesc" value="${escapeHtml(cat.seoDescription || "")}" /></div>
          </div>
        </details>
        <div style="margin-top:20px;display:flex;justify-content:space-between;gap:12px;">
          ${cat.id ? `<button type="button" id="ce-delete" class="btn btn-danger btn-sm">Delete Category</button>` : `<span></span>`}
          <button type="button" id="ce-save" class="btn btn-primary btn-lg">Save Category &amp; Update Menu</button>
        </div>
      </div>
    `;

    ctx.bindMediaPickerButtons(container);

    container.querySelector("#ce-cancel")?.addEventListener("click", () => {
      editingCategoryId = null;
      render();
    });

    container.querySelector("#ce-save")?.addEventListener("click", async () => {
      const v = (id) => container.querySelector(`#${id}`)?.value?.trim() || "";
      const name = v("ce-name");
      if (!name) {
        ctx.showToast("Category name is required.", "error");
        return;
      }
      const nextCat = {
        ...cat,
        id: cat.id || makeId("cat"),
        name,
        slug: v("ce-slug") || slugify(name),
        description: v("ce-desc"),
        imageUrl: v("ce-imageUrl"),
        imageAlt: v("ce-imageAlt"),
        subcategories: v("ce-subs")
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        displayOrder: Number(container.querySelector("#ce-order")?.value || 1),
        seoTitle: v("ce-seoTitle"),
        seoDescription: v("ce-seoDesc")
      };
      const idx = categories.findIndex((c) => c.id === nextCat.id);
      if (idx >= 0) categories[idx] = nextCat;
      else categories.push(nextCat);

      try {
        await saveCatalog(`Category "${nextCat.name}" saved!`);

        // Also sync into top header navigation mega-menu so it appears in the navbar & dropdown automatically
        const nav = structuredClone(ctx.cms?.navigation || {});
        nav.mainCategories = Array.isArray(nav.mainCategories) ? nav.mainCategories : [];
        const navSubs = (nextCat.subcategories || []).map((subLabel) => {
          const sSlug = slugify(subLabel);
          return {
            label: subLabel,
            slug: sSlug,
            href: `/shop/${nextCat.slug}?style=${sSlug}`
          };
        });
        const navIdx = nav.mainCategories.findIndex((m) => m.slug === nextCat.slug || (cat.slug && m.slug === cat.slug));
        if (navIdx >= 0) {
          nav.mainCategories[navIdx] = {
            ...nav.mainCategories[navIdx],
            label: nextCat.name,
            slug: nextCat.slug,
            href: `/shop/${nextCat.slug}`,
            subcategories: navSubs.length > 0 ? navSubs : nav.mainCategories[navIdx].subcategories || []
          };
        } else {
          nav.mainCategories.push({
            id: nextCat.id,
            label: nextCat.name,
            slug: nextCat.slug,
            href: `/shop/${nextCat.slug}`,
            isVisible: true,
            subcategories: navSubs
          });
        }
        await ctx.saveSection("navigation", nav, `Category "${nextCat.name}" & Header Menu synced!`);

        editingCategoryId = null;
        render();
      } catch (err) {
        ctx.showToast(err?.message || "Failed to save category.", "error");
      }
    });

    container.querySelector("#ce-delete")?.addEventListener("click", async () => {
      if (!window.confirm(`Delete category "${cat.name}" from store & menu?`)) return;
      categories = categories.filter((c) => c.id !== cat.id);
      try {
        await saveCatalog("Category deleted.");
        const nav = structuredClone(ctx.cms?.navigation || {});
        if (Array.isArray(nav.mainCategories)) {
          nav.mainCategories = nav.mainCategories.filter((m) => m.slug !== cat.slug);
          await ctx.saveSection("navigation", nav, "Category removed from store & top menu!");
        }
        editingCategoryId = null;
        render();
      } catch (err) {
        ctx.showToast(err?.message || "Delete failed.", "error");
      }
    });
  }

  function render() {
    if (editingProductId === "__new__") {
      renderProductEditor({
        id: "",
        title: "",
        slug: "",
        categorySlug: categories[0]?.slug || "t-shirts",
        startingPriceLkr: 1650,
        moq: 20,
        sizes: ["XS", "S", "M", "L", "XL", "XXL"],
        printMethods: ["Screen Printing", "DTF Printing"],
        colors: [{ name: "Midnight Navy", hex: "#06142B", imageUrl: "" }],
        galleryImages: [],
        featured: false,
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
      renderCategoryEditor({ id: "", name: "", slug: "", subcategories: [], displayOrder: categories.length + 1 });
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
        return `${p.title} ${p.slug} ${p.fabric || ""} ${p.gsm || ""}`.toLowerCase().includes(needle);
      }
      return true;
    });

    container.innerHTML = `
      <div class="admin-subtabs">
        <button type="button" class="admin-subtab ${subtab === "products" ? "is-active" : ""}" data-cat-tab="products">👕 T-Shirts &amp; Products (${products.length})</button>
        <button type="button" class="admin-subtab ${subtab === "categories" ? "is-active" : ""}" data-cat-tab="categories">📂 Categories &amp; Menu Dropdowns (${categories.length})</button>
      </div>

      ${
        subtab === "products"
          ? `
          <div class="admin-panel">
            <div class="admin-panel__head">
              <h2>Products Catalog</h2>
              <button type="button" id="cat-add-prod" class="btn btn-primary btn-sm">+ Add Product</button>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px;">
              <input type="search" id="cat-search" class="ts-input" style="flex:1;min-width:180px;min-height:40px;" value="${escapeHtml(searchQ)}" placeholder="Search products..." />
              <select id="cat-filter-sel" class="ts-select" style="width:auto;min-height:40px;">
                <option value="">All Categories</option>
                ${categories.map((c) => `<option value="${escapeHtml(c.slug)}" ${catFilter === c.slug ? "selected" : ""}>${escapeHtml(c.name)}</option>`).join("")}
              </select>
            </div>
            <div class="ts-table-wrap">
              <table class="ts-table">
                <thead>
                  <tr><th>Product</th><th>Category</th><th>Price</th><th>MOQ</th><th>Colors</th><th>Featured</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  ${filteredProducts
                    .map(
                      (p) => `
                      <tr>
                        <td>
                          <div style="display:flex;align-items:center;gap:10px;">
                            <img src="${escapeHtml(resolveAssetUrl(p.imageUrl))}" alt="" style="width:44px;height:44px;object-fit:cover;border-radius:6px;background:var(--bb-ice);" />
                            <div>
                              <strong>${escapeHtml(p.title)}</strong><br/>
                              <span class="font-mono text-muted" style="font-size:0.75rem;">${escapeHtml(p.gsm || "")} · ${escapeHtml(p.slug)}</span>
                            </div>
                          </div>
                        </td>
                        <td>${escapeHtml(p.categorySlug)}</td>
                        <td class="font-mono" style="font-weight:700;">${escapeHtml(formatLkr(p.startingPriceLkr, symbol))}</td>
                        <td class="font-mono">${escapeHtml(p.moq || "—")}</td>
                        <td class="font-mono">${(p.colors || []).length}</td>
                        <td>${p.featured ? `<span class="admin-badge admin-badge--done">Featured</span>` : `<span class="text-muted">Standard</span>`}</td>
                        <td><button type="button" class="btn btn-primary btn-sm" data-edit-prod="${escapeHtml(p.id)}">Edit</button></td>
                      </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>`
          : `
          <div class="admin-panel">
            <div class="admin-panel__head">
              <div>
                <h2 style="margin:0;">📂 Categories &amp; Top Menu Dropdowns</h2>
                <p class="text-muted" style="margin:4px 0 0;font-size:0.82rem;">✓ Auto-linked: Changes here automatically update the Top Menu Bar, Dropdowns, Home Carousel, Shop Page, Quote Form &amp; Footer!</p>
              </div>
              <button type="button" id="cat-add-cat" class="btn btn-primary btn-sm">+ Add Category</button>
            </div>
            <div class="ts-table-wrap">
              <table class="ts-table">
                <thead><tr><th>Order</th><th>Category</th><th>Slug</th><th>Subcategories</th><th>Actions</th></tr></thead>
                <tbody>
                  ${[...categories]
                    .sort((a, b) => (Number(a.displayOrder) || 99) - (Number(b.displayOrder) || 99))
                    .map(
                      (c) => `
                      <tr>
                        <td class="font-mono">${escapeHtml(c.displayOrder)}</td>
                        <td>
                          <div style="display:flex;align-items:center;gap:10px;">
                            <img src="${escapeHtml(resolveAssetUrl(c.imageUrl))}" alt="" style="width:44px;height:36px;object-fit:cover;border-radius:6px;background:var(--bb-ice);" />
                            <strong>${escapeHtml(c.name)}</strong>
                          </div>
                        </td>
                        <td class="font-mono">${escapeHtml(c.slug)}</td>
                        <td style="font-size:0.8rem;">${escapeHtml((c.subcategories || []).join(", "))}</td>
                        <td><button type="button" class="btn btn-primary btn-sm" data-edit-cat="${escapeHtml(c.id)}">Edit</button></td>
                      </tr>`
                    )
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
    container.querySelector("#cat-search")?.addEventListener("input", (e) => {
      searchQ = e.target.value;
      render();
    });
    container.querySelector("#cat-filter-sel")?.addEventListener("change", (e) => {
      catFilter = e.target.value;
      render();
    });
  }

  render();
}
