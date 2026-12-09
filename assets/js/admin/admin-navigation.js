/**
 * Thread & Stitch Admin — #navigation Tab (Utility Links, Category Mega Menu, Footer Columns)
 */

import { makeId, slugify } from "../format.js";
import { escapeHtml } from "../store.js";

function moveItem(arr, idx, dir) {
  const next = idx + dir;
  if (next < 0 || next >= arr.length) return;
  const [item] = arr.splice(idx, 1);
  arr.splice(next, 0, item);
}

export async function renderAdminNavigation(container, ctx) {
  const nav = structuredClone(ctx.cms?.navigation || {});
  nav.utilityLinks = Array.isArray(nav.utilityLinks) ? nav.utilityLinks : [];
  nav.mainCategories = Array.isArray(nav.mainCategories) ? nav.mainCategories : [];
  nav.ctaButton = nav.ctaButton || { label: "Get a Quote", href: "/custom-orders" };
  nav.mobileQuickCta = nav.mobileQuickCta || { label: "WhatsApp 074 113 4881", href: "https://wa.me/94741134881" };
  nav.footerColumns = Array.isArray(nav.footerColumns) ? nav.footerColumns : [];

  function syncFromDom() {
    container.querySelectorAll("[data-util-idx]").forEach((row) => {
      const i = Number(row.getAttribute("data-util-idx"));
      if (!nav.utilityLinks[i]) return;
      nav.utilityLinks[i].label = row.querySelector("[data-f='label']")?.value?.trim() || "";
      nav.utilityLinks[i].href = row.querySelector("[data-f='href']")?.value?.trim() || "/";
    });

    nav.ctaButton.label = container.querySelector("#nav-cta-label")?.value?.trim() || "";
    nav.ctaButton.href = container.querySelector("#nav-cta-href")?.value?.trim() || "/custom-orders";
    nav.mobileQuickCta.label = container.querySelector("#nav-mcta-label")?.value?.trim() || "";
    nav.mobileQuickCta.href = container.querySelector("#nav-mcta-href")?.value?.trim() || "";

    container.querySelectorAll("[data-mcat-idx]").forEach((card) => {
      const i = Number(card.getAttribute("data-mcat-idx"));
      const cat = nav.mainCategories[i];
      if (!cat) return;
      const nextLabel = card.querySelector("[data-f='label']")?.value?.trim() || "";
      const rawSlug = card.querySelector("[data-f='slug']")?.value?.trim() || "";
      const rawHref = card.querySelector("[data-f='href']")?.value?.trim() || "";
      const computedSlug =
        !rawSlug || (rawSlug === "new-category" && nextLabel && slugify(nextLabel) !== "new-category")
          ? slugify(nextLabel || "category")
          : slugify(rawSlug);

      cat.label = nextLabel;
      cat.slug = computedSlug;
      cat.href =
        !rawHref || rawHref === "/shop/new-category" ? `/shop/${computedSlug}` : rawHref;

      cat.subcategories = Array.from(card.querySelectorAll("[data-sub-idx]")).map((subRow) => {
        const sLabel = subRow.querySelector("[data-sf='label']")?.value?.trim() || "";
        const sRawSlug = subRow.querySelector("[data-sf='slug']")?.value?.trim() || "";
        const sRawHref = subRow.querySelector("[data-sf='href']")?.value?.trim() || "";
        const sSlug =
          !sRawSlug || (sRawSlug === "subcategory" && sLabel && slugify(sLabel) !== "subcategory")
            ? slugify(sLabel || "style")
            : slugify(sRawSlug);
        const sHref =
          !sRawHref || sRawHref.endsWith("?style=subcategory")
            ? `/shop/${computedSlug}?style=${sSlug}`
            : sRawHref;
        return {
          label: sLabel,
          slug: sSlug,
          href: sHref
        };
      });
    });

    container.querySelectorAll("[data-fcol-idx]").forEach((card) => {
      const i = Number(card.getAttribute("data-fcol-idx"));
      const col = nav.footerColumns[i];
      if (!col) return;
      col.title = card.querySelector("[data-f='title']")?.value?.trim() || "";
      col.links = Array.from(card.querySelectorAll("[data-flink-idx]")).map((lr) => ({
        label: lr.querySelector("[data-lf='label']")?.value?.trim() || "",
        href: lr.querySelector("[data-lf='href']")?.value?.trim() || "/"
      }));
    });
  }

  function render() {
    container.innerHTML = `
      <div class="admin-panel">
        <div class="admin-panel__head">
          <h2>Header CTA &amp; Mobile Quick Action</h2>
          <button type="button" id="nav-save-all" class="btn btn-primary btn-sm">Save Navigation &amp; Footer</button>
        </div>
        <div class="admin-grid-2">
          <div class="ts-field">
            <label class="ts-label" for="nav-cta-label">Primary Header CTA Label</label>
            <input class="ts-input" id="nav-cta-label" value="${escapeHtml(nav.ctaButton.label || "")}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="nav-cta-href">Primary Header CTA Href</label>
            <input class="ts-input" id="nav-cta-href" value="${escapeHtml(nav.ctaButton.href || "")}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="nav-mcta-label">Mobile Drawer Quick CTA Label</label>
            <input class="ts-input" id="nav-mcta-label" value="${escapeHtml(nav.mobileQuickCta.label || "")}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="nav-mcta-href">Mobile Drawer Quick CTA Href</label>
            <input class="ts-input" id="nav-mcta-href" value="${escapeHtml(nav.mobileQuickCta.href || "")}" />
          </div>
        </div>
      </div>

      <!-- Top Utility Links -->
      <div class="admin-panel">
        <div class="admin-panel__head">
          <h2>Top Utility Bar Links (${nav.utilityLinks.length})</h2>
          <button type="button" id="nav-add-util" class="btn btn-outline-navy btn-sm">+ Add Utility Link</button>
        </div>
        ${nav.utilityLinks
          .map(
            (link, idx) => `
            <div class="admin-item-card" data-util-idx="${idx}" style="padding:12px;">
              <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
                <input class="ts-input" style="flex:1;min-width:140px;" data-f="label" value="${escapeHtml(link.label)}" placeholder="Label" />
                <input class="ts-input font-mono" style="flex:1;min-width:160px;" data-f="href" value="${escapeHtml(link.href)}" placeholder="/about" />
                <button type="button" class="btn btn-subtle btn-sm" data-util-up="${idx}">↑</button>
                <button type="button" class="btn btn-subtle btn-sm" data-util-down="${idx}">↓</button>
                <button type="button" class="btn btn-danger btn-sm" data-util-del="${idx}">Delete</button>
              </div>
            </div>`
          )
          .join("")}
      </div>

      <!-- Main Header Categories & Subcategories Mega Menu -->
      <div class="admin-panel">
        <div class="admin-panel__head">
          <h2>Main Category Mega-Menu (${nav.mainCategories.length})</h2>
          <button type="button" id="nav-add-mcat" class="btn btn-outline-navy btn-sm">+ Add Menu Category</button>
        </div>
        ${nav.mainCategories
          .map(
            (cat, idx) => `
            <div class="admin-item-card" data-mcat-idx="${idx}">
              <div class="admin-item-card__bar">
                <strong>${escapeHtml(cat.label || "Untitled Category")}</strong>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="btn btn-subtle btn-sm" data-mcat-up="${idx}">↑</button>
                  <button type="button" class="btn btn-subtle btn-sm" data-mcat-down="${idx}">↓</button>
                  <button type="button" class="btn btn-danger btn-sm" data-mcat-del="${idx}">Remove</button>
                </div>
              </div>
              <div class="admin-grid-3" style="margin-bottom:12px;">
                <input class="ts-input" data-f="label" value="${escapeHtml(cat.label)}" placeholder="Category Label" />
                <input class="ts-input font-mono" data-f="slug" value="${escapeHtml(cat.slug)}" placeholder="slug" />
                <input class="ts-input font-mono" data-f="href" value="${escapeHtml(cat.href)}" placeholder="/shop/t-shirts" />
              </div>
              <div style="padding-left:14px;border-left:3px solid var(--bb-sky);">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <span style="font-size:0.8rem;font-weight:700;color:var(--text-muted);">Dropdown Subcategories</span>
                  <button type="button" class="btn btn-subtle btn-sm" data-add-sub="${idx}">+ Add Subcategory</button>
                </div>
                ${(cat.subcategories || [])
                  .map(
                    (sub, sIdx) => `
                    <div data-sub-idx="${sIdx}" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                      <input class="ts-input" style="flex:1;min-width:130px;min-height:38px;" data-sf="label" value="${escapeHtml(sub.label)}" placeholder="Sub label" />
                      <input class="ts-input font-mono" style="width:140px;min-height:38px;" data-sf="slug" value="${escapeHtml(sub.slug)}" placeholder="sub-slug" />
                      <input class="ts-input font-mono" style="flex:1;min-width:160px;min-height:38px;" data-sf="href" value="${escapeHtml(sub.href)}" placeholder="/shop/t-shirts?style=..." />
                      <button type="button" class="btn btn-danger btn-sm" data-del-sub="${idx}:${sIdx}">✕</button>
                    </div>`
                  )
                  .join("")}
              </div>
            </div>`
          )
          .join("")}
      </div>

      <!-- Footer Columns -->
      <div class="admin-panel">
        <div class="admin-panel__head">
          <h2>Footer Columns (${nav.footerColumns.length})</h2>
          <button type="button" id="nav-add-fcol" class="btn btn-outline-navy btn-sm">+ Add Footer Column</button>
        </div>
        ${nav.footerColumns
          .map(
            (col, cIdx) => `
            <div class="admin-item-card" data-fcol-idx="${cIdx}">
              <div class="admin-item-card__bar">
                <input class="ts-input" style="max-width:300px;" data-f="title" value="${escapeHtml(col.title)}" placeholder="Column Title" />
                <div style="display:flex;gap:6px;">
                  <button type="button" class="btn btn-subtle btn-sm" data-add-flink="${cIdx}">+ Add Link</button>
                  <button type="button" class="btn btn-danger btn-sm" data-del-fcol="${cIdx}">Remove Column</button>
                </div>
              </div>
              ${(col.links || [])
                .map(
                  (l, lIdx) => `
                  <div data-flink-idx="${lIdx}" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                    <input class="ts-input" style="flex:1;min-width:140px;min-height:38px;" data-lf="label" value="${escapeHtml(l.label)}" placeholder="Link Label" />
                    <input class="ts-input font-mono" style="flex:1;min-width:160px;min-height:38px;" data-lf="href" value="${escapeHtml(l.href)}" placeholder="/about" />
                    <button type="button" class="btn btn-danger btn-sm" data-del-flink="${cIdx}:${lIdx}">✕</button>
                  </div>`
                )
                .join("")}
            </div>`
          )
          .join("")}
        <div style="display:flex;justify-content:flex-end;margin-top:16px;">
          <button type="button" id="nav-save-bottom" class="btn btn-primary btn-lg">Save Navigation &amp; Footer</button>
        </div>
      </div>
    `;

    const doSave = async () => {
      syncFromDom();
      try {
        await ctx.saveSection("navigation", nav, "Navigation & Footer saved!");

        // Auto-create / sync matching catalog categories so every menu & dropdown link has a live page
        const existingCats = structuredClone(ctx.cms?.categories || []);
        let catalogChanged = false;
        nav.mainCategories.forEach((mcat, idx) => {
          if (!mcat.slug || !mcat.label) return;
          const subLabels = (mcat.subcategories || []).map((s) => s.label).filter(Boolean);
          const found = existingCats.find((c) => c.slug === mcat.slug);
          if (!found) {
            existingCats.push({
              id: mcat.id || makeId("cat"),
              slug: mcat.slug,
              name: mcat.label,
              description: `Browse ${mcat.label} custom apparel and promotional products.`,
              imageUrl: "/images/tshirt-lk/cat-tshirts.jpg",
              imageAlt: mcat.label,
              subcategories: subLabels,
              displayOrder: existingCats.length + idx + 1,
              isVisible: true
            });
            catalogChanged = true;
          } else if (subLabels.length > 0) {
            const mergedSubs = Array.from(new Set([...(found.subcategories || []), ...subLabels]));
            if (mergedSubs.length !== (found.subcategories || []).length) {
              found.subcategories = mergedSubs;
              catalogChanged = true;
            }
          }
        });
        if (catalogChanged) {
          await ctx.saveSection(
            "catalog",
            { categories: existingCats, products: ctx.cms?.products || [] },
            "Navigation & category pages synced!"
          );
        }
        render();
      } catch (err) {
        ctx.showToast(err?.message || "Save failed.", "error");
      }
    };

    container.querySelector("#nav-save-all")?.addEventListener("click", doSave);
    container.querySelector("#nav-save-bottom")?.addEventListener("click", doSave);

    container.querySelector("#nav-add-util")?.addEventListener("click", () => {
      syncFromDom();
      nav.utilityLinks.push({ id: makeId("util"), label: "New Link", href: "/" });
      render();
    });
    container.querySelectorAll("[data-util-up]").forEach((b) =>
      b.addEventListener("click", () => {
        syncFromDom();
        moveItem(nav.utilityLinks, Number(b.getAttribute("data-util-up")), -1);
        render();
      })
    );
    container.querySelectorAll("[data-util-down]").forEach((b) =>
      b.addEventListener("click", () => {
        syncFromDom();
        moveItem(nav.utilityLinks, Number(b.getAttribute("data-util-down")), 1);
        render();
      })
    );
    container.querySelectorAll("[data-util-del]").forEach((b) =>
      b.addEventListener("click", () => {
        syncFromDom();
        nav.utilityLinks.splice(Number(b.getAttribute("data-util-del")), 1);
        render();
      })
    );

    container.querySelector("#nav-add-mcat")?.addEventListener("click", () => {
      syncFromDom();
      nav.mainCategories.push({
        id: makeId("cat"),
        label: "New Category",
        slug: "new-category",
        href: "/shop/new-category",
        subcategories: []
      });
      render();
    });
    container.querySelectorAll("[data-mcat-up]").forEach((b) =>
      b.addEventListener("click", () => {
        syncFromDom();
        moveItem(nav.mainCategories, Number(b.getAttribute("data-mcat-up")), -1);
        render();
      })
    );
    container.querySelectorAll("[data-mcat-down]").forEach((b) =>
      b.addEventListener("click", () => {
        syncFromDom();
        moveItem(nav.mainCategories, Number(b.getAttribute("data-mcat-down")), 1);
        render();
      })
    );
    container.querySelectorAll("[data-mcat-del]").forEach((b) =>
      b.addEventListener("click", () => {
        syncFromDom();
        nav.mainCategories.splice(Number(b.getAttribute("data-mcat-del")), 1);
        render();
      })
    );
    container.querySelectorAll("[data-add-sub]").forEach((b) =>
      b.addEventListener("click", () => {
        syncFromDom();
        const i = Number(b.getAttribute("data-add-sub"));
        nav.mainCategories[i].subcategories = nav.mainCategories[i].subcategories || [];
        nav.mainCategories[i].subcategories.push({
          label: "Subcategory",
          slug: "subcategory",
          href: `/shop/${nav.mainCategories[i].slug}?style=subcategory`
        });
        render();
      })
    );
    container.querySelectorAll("[data-del-sub]").forEach((b) =>
      b.addEventListener("click", () => {
        syncFromDom();
        const [ci, si] = b.getAttribute("data-del-sub").split(":").map(Number);
        nav.mainCategories[ci]?.subcategories?.splice(si, 1);
        render();
      })
    );

    container.querySelector("#nav-add-fcol")?.addEventListener("click", () => {
      syncFromDom();
      nav.footerColumns.push({ id: makeId("fcol"), title: "New Column", links: [] });
      render();
    });
    container.querySelectorAll("[data-del-fcol]").forEach((b) =>
      b.addEventListener("click", () => {
        syncFromDom();
        nav.footerColumns.splice(Number(b.getAttribute("data-del-fcol")), 1);
        render();
      })
    );
    container.querySelectorAll("[data-add-flink]").forEach((b) =>
      b.addEventListener("click", () => {
        syncFromDom();
        const ci = Number(b.getAttribute("data-add-flink"));
        nav.footerColumns[ci].links.push({ label: "New Link", href: "/" });
        render();
      })
    );
    container.querySelectorAll("[data-del-flink]").forEach((b) =>
      b.addEventListener("click", () => {
        syncFromDom();
        const [ci, li] = b.getAttribute("data-del-flink").split(":").map(Number);
        nav.footerColumns[ci]?.links?.splice(li, 1);
        render();
      })
    );
  }

  render();
}
