/**
 * Thread & Stitch Admin — #media Tab
 * Upload Image (Firebase Storage or Spark-Safe Canvas Compression),
 * Register External/Local URL, Search, Inspect `usedIn` references, Copy URL, Delete safely.
 */

import {
  deleteMediaAsset,
  listMediaAssets,
  registerExternalMediaUrl,
  uploadMediaFile
} from "../cms-client.js";
import { resolveAssetUrl } from "../path-utils.js";
import { escapeHtml } from "../store.js";

function formatBytes(bytes) {
  const n = Number(bytes || 0);
  if (!n) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export async function renderAdminMedia(container, ctx) {
  let assets = [];
  let searchQ = "";
  let sourceFilter = "";

  async function load(force = false) {
    assets = await listMediaAssets({ forceRefresh: force });
  }

  await load(true);

  function render() {
    const q = searchQ.trim().toLowerCase();
    const filtered = assets.filter((a) => {
      if (sourceFilter && a.sourceType !== sourceFilter) return false;
      if (q) {
        return `${a.filename || ""} ${a.alt || ""} ${a.url || ""}`.toLowerCase().includes(q);
      }
      return true;
    });

    container.innerHTML = `
      <div class="admin-grid-2" style="margin-bottom:20px;">
        <div class="admin-panel" style="margin-bottom:0;">
          <div class="admin-panel__head"><h2>Upload New Image File</h2></div>
          <div class="admin-upload-drop">
            <p style="margin:0 0 10px;font-weight:700;color:var(--bb-navy-deep);">PNG, JPG, WEBP, SVG, GIF (Cloudinary Primary + Spark Auto-Compression Fallback)</p>
            <input type="file" id="media-upload-file" accept="image/*" style="margin-bottom:10px;max-width:100%;" />
            <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
              <input class="ts-input" id="media-upload-alt" style="max-width:260px;min-height:40px;" placeholder="Image alt text (optional)" />
              <button type="button" id="media-upload-btn" class="btn btn-primary btn-sm">Upload Image</button>
            </div>
          </div>
        </div>

        <div class="admin-panel" style="margin-bottom:0;">
          <div class="admin-panel__head"><h2>Register Image URL</h2></div>
          <div class="ts-form-grid">
            <div class="ts-field">
              <label class="ts-label" for="media-ext-url">Image URL (https:// or /images/...)</label>
              <input class="ts-input" id="media-ext-url" placeholder="https://... or /images/tshirt-lk/polo-midnight-navy.jpg" />
            </div>
            <div class="ts-field">
              <label class="ts-label" for="media-ext-alt">Alt Text</label>
              <input class="ts-input" id="media-ext-alt" placeholder="Describe this image" />
            </div>
            <button type="button" id="media-ext-btn" class="btn btn-outline-navy btn-sm">Register URL in Library</button>
          </div>
        </div>
      </div>

      <div class="admin-panel">
        <div class="admin-panel__head">
          <h2>Media Library (${filtered.length} of ${assets.length} Assets)</h2>
          <button type="button" id="media-refresh-btn" class="btn btn-subtle btn-sm">Refresh</button>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px;">
          <input type="search" id="media-search" class="ts-input" style="flex:1;min-width:200px;min-height:40px;" value="${escapeHtml(searchQ)}" placeholder="Search filename, alt text, or path..." />
          <select id="media-src-filter" class="ts-select" style="width:auto;min-height:40px;">
            <option value="">All Sources</option>
            <option value="cloudinary" ${sourceFilter === "cloudinary" ? "selected" : ""}>Uploaded (Cloudinary)</option>
            <option value="data_url" ${sourceFilter === "data_url" ? "selected" : ""}>Uploaded (Spark Data-URL)</option>
            <option value="upload" ${sourceFilter === "upload" ? "selected" : ""}>Uploaded (Storage / PHP)</option>
            <option value="external_url" ${sourceFilter === "external_url" ? "selected" : ""}>External URL</option>
            <option value="seed" ${sourceFilter === "seed" ? "selected" : ""}>Seed Assets</option>
          </select>
        </div>

        <div class="admin-media-grid">
          ${filtered
            .map((a) => {
              const usedCount = Array.isArray(a.usedIn) ? a.usedIn.length : 0;
              return `
                <article class="admin-media-card">
                  <div class="admin-media-card__preview">
                    <img src="${escapeHtml(resolveAssetUrl(a.url))}" alt="${escapeHtml(a.alt || a.filename)}" loading="lazy" />
                  </div>
                  <div class="admin-media-card__body">
                    <strong style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escapeHtml(a.filename)}">${escapeHtml(a.filename || a.id)}</strong>
                    <div style="display:flex;flex-wrap:wrap;gap:4px;">
                      <span class="admin-badge admin-badge--new">${escapeHtml(a.sourceType || "seed")}</span>
                      ${a.sizeBytes ? `<span class="font-mono text-muted" style="font-size:0.7rem;">${escapeHtml(formatBytes(a.sizeBytes))}</span>` : ""}
                    </div>
                    <div class="text-muted" style="font-size:0.72rem;" title="${escapeHtml((a.usedIn || []).join(", "))}">
                      ${usedCount > 0 ? `Used in <strong>${usedCount}</strong> place(s)` : "Not referenced"}
                    </div>
                    <div style="display:flex;gap:6px;margin-top:auto;padding-top:6px;">
                      <button type="button" class="btn btn-subtle btn-sm" style="flex:1;min-height:32px;font-size:0.75rem;" data-copy-url="${escapeHtml(a.url)}">Copy URL</button>
                      <button type="button" class="btn btn-danger btn-sm" style="min-height:32px;font-size:0.75rem;" data-del-media="${escapeHtml(a.id)}">Delete</button>
                    </div>
                  </div>
                </article>
              `;
            })
            .join("")}
        </div>
      </div>
    `;

    container.querySelector("#media-refresh-btn")?.addEventListener("click", async () => {
      await load(true);
      render();
    });

    container.querySelector("#media-search")?.addEventListener("input", (e) => {
      searchQ = e.target.value;
      render();
      const el = container.querySelector("#media-search");
      el?.focus();
      el?.setSelectionRange(searchQ.length, searchQ.length);
    });

    container.querySelector("#media-src-filter")?.addEventListener("change", (e) => {
      sourceFilter = e.target.value;
      render();
    });

    container.querySelector("#media-upload-btn")?.addEventListener("click", async () => {
      const file = container.querySelector("#media-upload-file")?.files?.[0];
      const alt = container.querySelector("#media-upload-alt")?.value?.trim() || "";
      if (!file) {
        ctx.showToast("Please select an image file to upload.", "error");
        return;
      }
      const btn = container.querySelector("#media-upload-btn");
      btn.disabled = true;
      btn.textContent = "Compressing & Uploading...";
      try {
        await uploadMediaFile(file, { alt });
        ctx.showToast("Image uploaded to Media Library!", "success");
        await ctx.refreshCms();
        await load(true);
        render();
      } catch (err) {
        ctx.showToast(err?.message || "Upload failed.", "error", 5000);
        btn.disabled = false;
        btn.textContent = "Upload Image";
      }
    });

    container.querySelector("#media-ext-btn")?.addEventListener("click", async () => {
      const url = container.querySelector("#media-ext-url")?.value?.trim() || "";
      const alt = container.querySelector("#media-ext-alt")?.value?.trim() || "";
      if (!url) {
        ctx.showToast("Enter an image URL.", "error");
        return;
      }
      try {
        await registerExternalMediaUrl({ url, alt });
        ctx.showToast("Image URL registered!", "success");
        await ctx.refreshCms();
        await load(true);
        render();
      } catch (err) {
        ctx.showToast(err?.message || "Failed to register URL.", "error");
      }
    });

    container.querySelectorAll("[data-copy-url]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const url = btn.getAttribute("data-copy-url") || "";
        try {
          await navigator.clipboard.writeText(url);
          ctx.showToast("URL copied to clipboard!", "success");
        } catch {
          ctx.showToast(url, "info");
        }
      });
    });

    container.querySelectorAll("[data-del-media]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-del-media");
        const asset = assets.find((a) => a.id === id);
        if (!asset) return;
        const used = Array.isArray(asset.usedIn) ? asset.usedIn : [];
        const warning =
          used.length > 0
            ? `This image is currently referenced in ${used.length} place(s):\n- ${used.join("\n- ")}\n\nDeleting it will automatically unlink these references. Continue?`
            : `Delete "${asset.filename || asset.id}" from the Media Library?`;
        if (!window.confirm(warning)) return;

        try {
          await deleteMediaAsset(id, { unlink: true });
          ctx.showToast("Media asset deleted & references unlinked.", "success");
          await ctx.refreshCms();
          await load(true);
          render();
        } catch (err) {
          ctx.showToast(err?.message || "Delete failed.", "error");
        }
      });
    });
  }

  render();
}
