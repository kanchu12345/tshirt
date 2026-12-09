/**
 * Thread & Stitch — Admin CMS Studio Shell, Router, Seed Utility & Reusable MediaPickerModal
 */

import {
  getBackendStatus,
  getCmsSnapshot,
  listMediaAssets,
  registerExternalMediaUrl,
  saveCmsSection,
  seedFirestoreFromJson,
  uploadMediaFile
} from "../cms-client.js";
import { resolveAssetUrl, resolveRouteHref } from "../path-utils.js";
import { escapeHtml, showToast } from "../store.js";
import { requireAdminAuth, signOutAdmin } from "./admin-auth.js";
import { renderAdminCatalog } from "./admin-catalog.js";
import { renderAdminContent } from "./admin-content.js";
import { renderAdminHome } from "./admin-home.js";
import { renderAdminMedia } from "./admin-media.js";
import { renderAdminNavigation } from "./admin-navigation.js";
import { renderAdminOverview } from "./admin-overview.js";
import { renderAdminPages } from "./admin-pages.js";
import { renderAdminSettings } from "./admin-settings.js";

const TABS = [
  { id: "overview", label: "Overview & Inbox", render: renderAdminOverview },
  { id: "settings", label: "Site Settings", render: renderAdminSettings },
  { id: "navigation", label: "Navigation & Footer", render: renderAdminNavigation },
  { id: "home", label: "Home Page Builder", render: renderAdminHome },
  { id: "catalog", label: "Products & Categories", render: renderAdminCatalog },
  { id: "pages", label: "Inner Pages & Gallery", render: renderAdminPages },
  { id: "content", label: "Clients, Reviews & FAQs", render: renderAdminContent },
  { id: "media", label: "Media Library", render: renderAdminMedia }
];

let currentCms = null;
let currentUser = null;
let currentTabId = "overview";

export function renderMediaPickerField({ id, label, value = "", placeholder = "/images/..." }) {
  const previewSrc = value ? resolveAssetUrl(value) : "";
  return `
    <div class="ts-field admin-media-field">
      <label class="ts-label" for="${escapeHtml(id)}">${escapeHtml(label)}</label>
      <div class="admin-media-field__row">
        ${
          previewSrc
            ? `<img src="${escapeHtml(previewSrc)}" alt="" class="admin-media-thumb" data-media-preview-for="${escapeHtml(id)}" />`
            : `<div class="admin-media-thumb" data-media-preview-for="${escapeHtml(id)}" style="display:flex;align-items:center;justify-content:center;font-size:0.7rem;color:var(--text-muted);">No img</div>`
        }
        <input class="ts-input" style="flex:1;min-width:180px;" id="${escapeHtml(id)}" name="${escapeHtml(id)}" value="${escapeHtml(value)}" placeholder="${escapeHtml(placeholder)}" />
        <button type="button" class="btn btn-outline-navy btn-sm" data-open-media-picker="${escapeHtml(id)}">Choose / Upload</button>
      </div>
    </div>
  `;
}

export function bindMediaPickerButtons(container, onPicked) {
  if (!container) return;
  container.querySelectorAll("[data-open-media-picker]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-open-media-picker");
      const inputEl = container.querySelector(`#${CSS.escape(targetId)}`) || document.getElementById(targetId);
      openMediaPickerModal({
        currentUrl: inputEl?.value || "",
        onSelect: (asset) => {
          if (inputEl) {
            inputEl.value = asset.url;
            inputEl.dispatchEvent(new Event("input", { bubbles: true }));
            inputEl.dispatchEvent(new Event("change", { bubbles: true }));
          }
          const preview = container.querySelector(`[data-media-preview-for="${CSS.escape(targetId)}"]`);
          if (preview) {
            if (preview.tagName === "IMG") {
              preview.src = resolveAssetUrl(asset.url);
            } else {
              const img = document.createElement("img");
              img.className = "admin-media-thumb";
              img.setAttribute("data-media-preview-for", targetId);
              img.src = resolveAssetUrl(asset.url);
              preview.replaceWith(img);
            }
          }
          if (typeof onPicked === "function") onPicked(targetId, asset);
        }
      });
    });
  });
}

export async function openMediaPickerModal({ currentUrl = "", onSelect } = {}) {
  const backdrop = document.getElementById("admin-media-picker-backdrop");
  const body = document.getElementById("admin-media-picker-body");
  if (!backdrop || !body) return;

  backdrop.classList.add("is-open");
  body.innerHTML = `<div class="ts-loading-box"><div class="ts-spinner"></div><p>Loading Media Library...</p></div>`;

  let assets = [];
  let search = "";
  try {
    assets = await listMediaAssets({ forceRefresh: false });
  } catch (err) {
    body.innerHTML = `<div class="ts-alert ts-alert--error">${escapeHtml(err?.message || "Failed to load media.")}</div>`;
    return;
  }

  const close = () => {
    backdrop.classList.remove("is-open");
  };

  document.getElementById("admin-media-picker-close")?.addEventListener("click", close, { once: true });

  const renderPicker = () => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? assets.filter(
          (a) =>
            String(a.filename || "").toLowerCase().includes(q) ||
            String(a.alt || "").toLowerCase().includes(q) ||
            String(a.url || "").toLowerCase().includes(q)
        )
      : assets;

    body.innerHTML = `
      <div class="admin-grid-2" style="margin-bottom:16px;">
        <div style="padding:12px;border:1px solid var(--border-subtle);border-radius:var(--radius-sm);background:var(--bb-ice);">
          <div style="font-weight:700;font-size:0.82rem;margin-bottom:6px;">Upload New Image (Auto Spark Compression)</div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <input type="file" id="picker-file-input" accept="image/*" style="flex:1;min-width:140px;font-size:0.82rem;" />
            <button type="button" id="picker-upload-btn" class="btn btn-primary btn-sm">Upload &amp; Select</button>
          </div>
        </div>
        <div style="padding:12px;border:1px solid var(--border-subtle);border-radius:var(--radius-sm);background:var(--bb-ice);">
          <div style="font-weight:700;font-size:0.82rem;margin-bottom:6px;">Add by External or Local URL</div>
          <div style="display:flex;gap:8px;">
            <input type="url" id="picker-ext-url" class="ts-input" style="min-height:38px;font-size:0.85rem;" placeholder="https://... or /images/..." />
            <button type="button" id="picker-ext-btn" class="btn btn-outline-navy btn-sm">Add</button>
          </div>
        </div>
      </div>

      <div style="margin-bottom:14px;">
        <input type="search" id="picker-search" class="ts-input" value="${escapeHtml(search)}" placeholder="Filter library by filename, alt text, or folder (e.g. tshirt-lk, polo, hero)..." />
      </div>

      <div class="admin-media-grid" style="max-height:50dvh;overflow-y:auto;padding-right:4px;">
        ${filtered
          .map(
            (a) => `
            <button type="button" class="admin-media-card ${a.url === currentUrl ? "is-selected" : ""}" data-pick-id="${escapeHtml(a.id)}" style="text-align:left;padding:0;">
              <div class="admin-media-card__preview">
                <img src="${escapeHtml(resolveAssetUrl(a.url))}" alt="${escapeHtml(a.alt || a.filename)}" loading="lazy" />
              </div>
              <div class="admin-media-card__body">
                <strong style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(a.filename || a.id)}</strong>
                <span class="text-muted" style="font-size:0.7rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(a.url)}</span>
              </div>
            </button>`
          )
          .join("")}
      </div>
    `;

    body.querySelector("#picker-search")?.addEventListener("input", (e) => {
      search = e.target.value;
      renderPicker();
      const el = body.querySelector("#picker-search");
      el?.focus();
      el?.setSelectionRange(search.length, search.length);
    });

    body.querySelector("#picker-upload-btn")?.addEventListener("click", async () => {
      const file = body.querySelector("#picker-file-input")?.files?.[0];
      if (!file) {
        showToast("Choose an image file first.", "error");
        return;
      }
      const btn = body.querySelector("#picker-upload-btn");
      btn.disabled = true;
      btn.textContent = "Uploading...";
      try {
        const asset = await uploadMediaFile(file);
        showToast("Image uploaded & selected!", "success");
        if (typeof onSelect === "function") onSelect(asset);
        close();
        getCmsSnapshot({ forceRefresh: true })
          .then((snap) => {
            currentCms = snap;
          })
          .catch(() => {});
      } catch (err) {
        showToast(err?.message || "Upload failed.", "error");
        btn.disabled = false;
        btn.textContent = "Upload & Select";
      }
    });

    body.querySelector("#picker-ext-btn")?.addEventListener("click", async () => {
      const url = body.querySelector("#picker-ext-url")?.value?.trim() || "";
      if (!url) return;
      try {
        const asset = await registerExternalMediaUrl({ url });
        showToast("Image URL registered!", "success");
        currentCms = await getCmsSnapshot({ forceRefresh: true });
        if (typeof onSelect === "function") onSelect(asset);
        close();
      } catch (err) {
        showToast(err?.message || "Could not add URL.", "error");
      }
    });

    body.querySelectorAll("[data-pick-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = assets.find((a) => a.id === btn.getAttribute("data-pick-id"));
        if (found && typeof onSelect === "function") {
          onSelect(found);
          close();
        }
      });
    });
  };

  renderPicker();
}

function getTabFromHash() {
  const raw = (window.location.hash || "#overview").replace(/^#/, "").trim();
  return TABS.some((t) => t.id === raw) ? raw : "overview";
}

async function refreshCms() {
  currentCms = await getCmsSnapshot({ forceRefresh: true });
  renderStatusPill();
  return currentCms;
}

async function saveSection(sectionKey, payload, successLabel = "Saved & published live!") {
  currentCms = await saveCmsSection(sectionKey, payload);
  renderStatusPill();
  showToast(successLabel, "success");
  return currentCms;
}

function renderStatusPill() {
  const host = document.getElementById("admin-backend-status-pill");
  const banner = document.getElementById("admin-unseeded-banner");
  const st = getBackendStatus();
  if (host) {
    const isLive = st.source === "firestore" || st.source === "php";
    host.className = `admin-status-pill ${isLive ? "admin-status-pill--live" : "admin-status-pill--warn"}`;
    host.innerHTML = `<span class="admin-status-dot"></span><span>${escapeHtml(st.label)}</span>`;
  }
  if (banner) {
    if (st.firebaseConfigured && st.firestoreSeeded === false) {
      banner.style.display = "flex";
    } else {
      banner.style.display = "none";
    }
  }
}

async function handleSeedFirestore() {
  const confirmed = window.confirm(
    "Seed / Reset Cloud Firestore from ./data/cms.json? This will overwrite cms/{site,home,catalog,content,pages} and import all canonical mediaLibrary records."
  );
  if (!confirmed) return;

  const btn = document.getElementById("admin-seed-btn");
  if (btn) {
    btn.disabled = true;
    btn.textContent = "Seeding Firestore...";
  }
  try {
    const res = await seedFirestoreFromJson({
      seededBy: currentUser?.email || "admin",
      onProgress: ({ message }) => {
        if (btn) btn.textContent = message;
      }
    });
    showToast(`Seeded ${res.sectionsWritten} sections & ${res.mediaCount} media assets!`, "success");
    await refreshCms();
    await renderActiveTab();
  } catch (err) {
    showToast(err?.message || "Firestore seed failed.", "error", 5000);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "Seed / Reset Firestore";
    }
  }
}

async function renderActiveTab() {
  currentTabId = getTabFromHash();
  const tab = TABS.find((t) => t.id === currentTabId) || TABS[0];

  document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.getAttribute("data-admin-tab") === tab.id);
  });

  const titleEl = document.getElementById("admin-topbar-title");
  if (titleEl) titleEl.textContent = tab.label;

  const host = document.getElementById("admin-tab-viewport");
  if (!host) return;
  host.innerHTML = `<div class="ts-loading-box"><div class="ts-spinner"></div><p>Loading ${escapeHtml(tab.label)}...</p></div>`;

  // Close mobile sidebar after navigation
  document.getElementById("admin-sidebar")?.classList.remove("is-open");
  document.getElementById("admin-sidebar-backdrop")?.classList.remove("is-open");

  const ctx = {
    get cms() {
      return currentCms;
    },
    user: currentUser,
    refreshCms,
    saveSection,
    showToast,
    openMediaPickerModal,
    renderMediaPickerField,
    bindMediaPickerButtons
  };

  try {
    await tab.render(host, ctx);
  } catch (err) {
    console.error(`[AdminTab:${tab.id}]`, err);
    host.innerHTML = `<div class="ts-alert ts-alert--error">Failed to load ${escapeHtml(tab.label)}: ${escapeHtml(err?.message || "Unknown error")}</div>`;
  }
}

function renderShellChrome() {
  const root = document.getElementById("admin-app");
  if (!root) return;

  root.innerHTML = `
    <div class="admin-shell">
      <div class="admin-sidebar-backdrop" id="admin-sidebar-backdrop"></div>

      <aside class="admin-sidebar dark-surface" id="admin-sidebar" aria-label="Admin Navigation">
        <div class="admin-sidebar__brand">
          <a href="#overview" style="display:inline-flex;align-items:center;gap:8px;">
            <img src="${escapeHtml(resolveAssetUrl("/images/brand/thread-and-stitch-logo-light.png"))}" alt="Thread &amp; Stitch" class="admin-sidebar__logo" />
          </a>
          <span class="admin-badge admin-badge--new">Studio</span>
        </div>

        <nav class="admin-sidebar__nav">
          ${TABS.map(
            (t) => `
            <button type="button" class="admin-nav-btn" data-admin-tab="${escapeHtml(t.id)}">
              <span>${escapeHtml(t.label)}</span>
            </button>`
          ).join("")}
        </nav>

        <div class="admin-sidebar__footer">
          <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">Signed in: <strong>${escapeHtml(currentUser?.email || "Admin")}</strong></div>
          <a href="${escapeHtml(resolveRouteHref("/"))}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost-light btn-sm btn-block">View Live Storefront ↗</a>
          <button type="button" id="admin-signout-btn" class="btn btn-danger btn-sm btn-block">Sign Out</button>
        </div>
      </aside>

      <div class="admin-main">
        <header class="admin-topbar">
          <div class="admin-topbar__left">
            <button type="button" class="btn-icon admin-menu-btn" id="admin-mobile-menu-btn" aria-label="Open admin menu">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            </button>
            <h1 class="admin-topbar__title" id="admin-topbar-title">Overview &amp; Inbox</h1>
          </div>

          <div class="admin-topbar__right">
            <span id="admin-backend-status-pill" class="admin-status-pill"></span>
            <a href="${escapeHtml(resolveRouteHref("/"))}?edit=1" class="btn btn-primary btn-sm">Visual Live Editor ✎</a>
            <button type="button" id="admin-seed-btn" class="btn btn-outline-navy btn-sm">Seed / Reset Firestore</button>
            <a href="${escapeHtml(resolveRouteHref("/"))}" target="_blank" rel="noopener noreferrer" class="btn btn-subtle btn-sm">View Site ↗</a>
          </div>
        </header>

        <div class="admin-content">
          <div id="admin-unseeded-banner" class="ts-alert ts-alert--info" style="display:none;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:20px;">
            <div>
              <strong>Firestore is connected but not seeded yet.</strong> Click the button to populate all CMS sections and media records from <code>data/cms.json</code>.
            </div>
            <button type="button" id="admin-banner-seed-btn" class="btn btn-primary btn-sm">Seed Firestore Now</button>
          </div>

          <div id="admin-tab-viewport"></div>
        </div>
      </div>
    </div>
  `;

  document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.getAttribute("data-admin-tab");
      if (window.location.hash !== `#${next}`) {
        window.location.hash = `#${next}`;
      } else {
        renderActiveTab();
      }
    });
  });

  document.getElementById("admin-mobile-menu-btn")?.addEventListener("click", () => {
    document.getElementById("admin-sidebar")?.classList.add("is-open");
    document.getElementById("admin-sidebar-backdrop")?.classList.add("is-open");
  });
  document.getElementById("admin-sidebar-backdrop")?.addEventListener("click", () => {
    document.getElementById("admin-sidebar")?.classList.remove("is-open");
    document.getElementById("admin-sidebar-backdrop")?.classList.remove("is-open");
  });

  document.getElementById("admin-seed-btn")?.addEventListener("click", handleSeedFirestore);
  document.getElementById("admin-banner-seed-btn")?.addEventListener("click", handleSeedFirestore);
  document.getElementById("admin-signout-btn")?.addEventListener("click", () => {
    signOutAdmin({ redirectToLogin: true });
  });
}

async function bootAdminStudio() {
  const user = await requireAdminAuth({ loginPath: "login.html" });
  if (!user) return;
  currentUser = user;
  currentCms = await getCmsSnapshot({ forceRefresh: true });
  renderShellChrome();
  renderStatusPill();
  await renderActiveTab();
  window.addEventListener("hashchange", () => {
    renderActiveTab();
  });
}

bootAdminStudio().catch((err) => {
  console.error("[AdminStudio]", err);
  const root = document.getElementById("admin-app");
  if (root) {
    root.innerHTML = `<div class="container-page" style="padding-top:60px;"><div class="ts-alert ts-alert--error">Admin Studio initialization failed: ${escapeHtml(err?.message || "Unknown error")}</div></div>`;
  }
});
