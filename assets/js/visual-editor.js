/**
 * Thread & Stitch — Visual Live Editor (?edit=1)
 *
 * Lets signed-in admins click any tagged text or image directly on the live
 * storefront to edit, upload (Cloudinary), or delete it, and immediately
 * auto-publishes straight to Firebase Firestore.
 */

import { deriveWhatsAppFields, saveCmsSection, uploadMediaFile } from "./cms-client.js";
import { FIREBASE_CONFIG, getFirebaseAuth, isAdminEmailAllowed } from "./firebase-config.js";
import { resolveAssetUrl, resolveRouteHref } from "./path-utils.js";
import { escapeHtml, showToast } from "./store.js";

const EDITABLE_PAGES = [
  { label: "🏠 Home Page", href: "/?edit=1" },
  { label: "🛍️ Shop / Catalog", href: "/shop?edit=1" },
  { label: "🏢 About Us", href: "/about?edit=1" },
  { label: "📋 Custom Orders & Quote", href: "/custom-orders?edit=1" },
  { label: "🖼️ Portfolio Gallery", href: "/gallery?edit=1" },
  { label: "📏 Size Guide", href: "/size-guide?edit=1" },
  { label: "📞 Contact Us", href: "/contact?edit=1" },
  { label: "❓ FAQ Page", href: "/faq?edit=1" }
];

const FIRESTORE_RULES_SNIPPET = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAdmin() {
      return request.auth != null;
    }
    match /cms/{docId} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /media/{assetId} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /inquiries/{inquiryId} {
      allow create: if true;
      allow read, update, delete: if isAdmin();
    }
  }
}`;

function getByPath(obj, path) {
  return path.split(".").reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
}

function setByPath(obj, path, value) {
  const keys = path.split(".");
  let cur = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    if (cur[k] == null || typeof cur[k] !== "object") {
      cur[k] = /^\d+$/.test(keys[i + 1]) ? [] : {};
    }
    cur = cur[k];
  }
  cur[keys[keys.length - 1]] = value;
}

function inferSectionFromPath(path, explicitSection) {
  if (explicitSection) return explicitSection;
  const rootKey = String(path || "").split(".")[0];
  if (rootKey === "siteSettings" || rootKey === "navigation") return "site";
  if (rootKey === "categories" || rootKey === "products") return "catalog";
  if (rootKey === "clientLogos" || rootKey === "testimonials" || rootKey === "faqs") return "content";
  if (rootKey === "pages") return "pages";
  return "home";
}

function formatHighlightHeadingHtml(text) {
  const clean = String(text || "").trim();
  if (!clean) return "";
  const parts = clean.split(/\s+/);
  if (parts.length <= 1) {
    return `<span class="ts-need-highlight">${escapeHtml(clean)}</span>`;
  }
  const last = parts.pop();
  return `${escapeHtml(parts.join(" "))} <span class="ts-need-highlight">${escapeHtml(last)}</span>`;
}

function showRulesHelpModal() {
  if (document.getElementById("ts-ve-rules-modal")) return;
  const projectId = FIREBASE_CONFIG?.projectId || "tshits-d968d";
  const rulesConsoleUrl = `https://console.firebase.google.com/project/${encodeURIComponent(projectId)}/firestore/databases/default/security`;

  const backdrop = document.createElement("div");
  backdrop.className = "ts-ve-modal-backdrop";
  backdrop.id = "ts-ve-rules-modal";
  backdrop.innerHTML = `
    <div class="ts-ve-modal" style="width:min(100%, 560px);" role="dialog" aria-modal="true">
      <div class="ts-ve-modal__head" style="background:#991B1B;">
        <span>Action Needed: Enable Firestore Security Rules</span>
        <button type="button" class="ts-ve-btn ts-ve-btn--ghost" data-ve-rules-close style="padding:4px 9px;">✕</button>
      </div>
      <div class="ts-ve-modal__body">
        <p style="margin:0;font-size:0.88rem;line-height:1.5;color:#111;">
          Firebase blocked saving because your <strong>Firestore Security Rules</strong> are still locked in default mode.
          Copy the rules below, paste them in Firebase Console &rarr; <strong>Firestore &rarr; Security</strong>, and click <strong>Publish</strong>:
        </p>
        <textarea readonly id="ts-ve-rules-code" class="ts-textarea font-mono" style="min-height:175px;font-size:0.76rem;background:#F8FAFC;">${escapeHtml(FIRESTORE_RULES_SNIPPET)}</textarea>
      </div>
      <div class="ts-ve-modal__foot">
        <button type="button" class="ts-ve-btn ts-ve-btn--save" id="ts-ve-copy-rules">1. Copy Rules</button>
        <div style="display:flex;gap:8px;">
          <a href="${escapeHtml(rulesConsoleUrl)}" target="_blank" rel="noopener noreferrer" class="ts-ve-btn" style="background:#1D4ED8;color:#fff;">2. Open Firebase Security Tab ↗</a>
          <button type="button" class="ts-ve-btn ts-ve-btn--ghost" style="color:#111;background:#e5e5e5;" data-ve-rules-close>Close</button>
        </div>
      </div>
    </div>
  `;

  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop || e.target.closest("[data-ve-rules-close]")) backdrop.remove();
  });
  backdrop.querySelector("#ts-ve-copy-rules")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(FIRESTORE_RULES_SNIPPET);
      showToast("Firestore rules copied! Paste in Firebase Console & click Publish.", "success", 4500);
    } catch {
      backdrop.querySelector("#ts-ve-rules-code")?.select();
      document.execCommand("copy");
      showToast("Firestore rules copied!", "success", 3500);
    }
  });
  document.body.appendChild(backdrop);
}

function injectEditorStyles() {
  if (document.getElementById("ts-ve-styles")) return;
  const style = document.createElement("style");
  style.id = "ts-ve-styles";
  style.textContent = `
    body.ts-ve-active { padding-top: 52px !important; min-width: 1120px; overflow-x: auto; }
    body.ts-ve-active .ts-hero-desktop { display: block !important; }
    body.ts-ve-active .ts-hero-mobile { display: none !important; }
    body.ts-ve-active .ts-carnage-nav { display: flex !important; }
    body.ts-ve-active .ts-header__inner { height: 76px !important; }
    body.ts-ve-active .ts-menu-toggle { display: none !important; }
    body.ts-ve-active .ts-welcome-trio { grid-template-columns: 1fr 1.25fr 1fr !important; }
    body.ts-ve-active .ts-trust-grid { grid-template-columns: repeat(3, 1fr) !important; }
    body.ts-ve-active .ts-need-video-grid { grid-template-columns: 1fr 1.15fr !important; }
    .ts-ve-bar {
      position: fixed; top: 0; left: 0; right: 0; height: 52px; z-index: 9999;
      background: #1A1A1A; color: #FFFFFF; display: flex; align-items: center;
      justify-content: space-between; padding: 0 18px; gap: 12px;
      box-shadow: 0 2px 12px rgba(0,0,0,0.28); font-family: var(--font-sans, sans-serif);
    }
    .ts-ve-bar__left { display: flex; align-items: center; gap: 10px; font-size: 0.88rem; font-weight: 700; }
    .ts-ve-badge { background: #B3D236; color: #000; padding: 3px 10px; border-radius: 999px; font-size: 0.75rem; font-weight: 800; }
    .ts-ve-bar__actions { display: flex; align-items: center; gap: 8px; }
    .ts-ve-btn {
      border: 0; border-radius: 5px; padding: 7px 14px; font-size: 0.82rem; font-weight: 700;
      cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; gap: 6px;
    }
    .ts-ve-btn--save { background: #B3D236; color: #000; }
    .ts-ve-btn--save:disabled { opacity: 0.6; cursor: wait; }
    .ts-ve-btn--ghost { background: rgba(255,255,255,0.12); color: #fff; }
    .ts-ve-btn--danger { background: #DC2626; color: #fff; }
    body.ts-ve-active [data-cms-path] {
      cursor: pointer !important;
      outline: 2px dashed rgba(179, 210, 54, 0.75);
      outline-offset: 2px;
      transition: outline-color 140ms ease, background-color 140ms ease;
    }
    body.ts-ve-active [data-cms-path]:hover {
      outline: 2px solid #B3D236 !important;
      box-shadow: 0 0 0 4px rgba(179, 210, 54, 0.22);
    }
    .ts-ve-modal-backdrop {
      position: fixed; inset: 0; z-index: 10000; background: rgba(0,0,0,0.55);
      display: flex; align-items: center; justify-content: center; padding: 16px;
    }
    .ts-ve-modal {
      width: min(100%, 480px); background: #FFFFFF; color: #111111; border-radius: 10px;
      box-shadow: 0 18px 48px rgba(0,0,0,0.32); overflow: hidden; font-family: var(--font-sans, sans-serif);
    }
    .ts-ve-modal__head {
      background: #1A1A1A; color: #FFFFFF; padding: 14px 18px;
      display: flex; align-items: center; justify-content: space-between; font-weight: 700;
    }
    .ts-ve-modal__body { padding: 18px; display: flex; flex-direction: column; gap: 14px; }
    .ts-ve-modal__foot {
      padding: 12px 18px; background: #F5F5F5; display: flex; align-items: center;
      justify-content: space-between; gap: 8px;
    }
    .ts-ve-preview {
      width: 100%; max-height: 190px; object-fit: contain; background: #F4F4F4;
      border: 1px solid #E5E5E5; border-radius: 6px; padding: 6px;
    }
  `;
  document.head.appendChild(style);
}

async function waitForAuthUser() {
  const auth = await getFirebaseAuth();
  if (auth.currentUser) return auth.currentUser;
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), 3500);
    const unsub = auth.onAuthStateChanged((user) => {
      clearTimeout(timer);
      unsub();
      resolve(user);
    });
  });
}

export async function initVisualEditor(cms) {
  const user = await waitForAuthUser();
  if (!user || !isAdminEmailAllowed(user.email)) {
    showToast("Sign in to Admin Panel first to use Visual Live Editor.", "error", 5000);
    window.location.href = resolveRouteHref("/admin/login");
    return;
  }

  injectEditorStyles();
  document.body.classList.add("ts-ve-active");

  const draft = structuredClone(cms);
  const dirtySections = new Set();

  const isEmbed = new URLSearchParams(window.location.search).get("embed") === "1";
  const curPath = window.location.pathname.toLowerCase();
  const pageOptionsHtml = EDITABLE_PAGES.map((p) => {
    const targetUrl = resolveRouteHref(isEmbed ? `${p.href}&embed=1` : p.href);
    const pageFile = p.href.split("?")[0] === "/" ? "index.html" : `${p.href.split("?")[0].slice(1)}.html`;
    const isSel =
      curPath.endsWith(`/${pageFile}`) ||
      (pageFile === "index.html" && (curPath.endsWith("/") || curPath.endsWith("/tshirt")));
    return `<option value="${escapeHtml(targetUrl)}" ${isSel ? "selected" : ""}>${escapeHtml(p.label)}</option>`;
  }).join("");

  const bar = document.createElement("div");
  bar.className = "ts-ve-bar";
  bar.innerHTML = `
    <div class="ts-ve-bar__left">
      <span class="ts-ve-badge">LIVE EDITOR</span>
      <select id="ts-ve-page-select" style="background:#2A2A2A;color:#fff;border:1px solid #444;border-radius:5px;padding:5px 10px;font-size:0.82rem;font-weight:700;cursor:pointer;">
        ${pageOptionsHtml}
      </select>
      <span style="font-weight:500;opacity:0.9;">Click any dashed text or image to change it</span>
    </div>
    <div class="ts-ve-bar__actions">
      <button type="button" class="ts-ve-btn ts-ve-btn--save" id="ts-ve-save">Save &amp; Publish</button>
      ${
        isEmbed
          ? ""
          : `<a href="${escapeHtml(resolveRouteHref("/admin"))}" class="ts-ve-btn ts-ve-btn--ghost">Admin Panel</a>
             <button type="button" class="ts-ve-btn ts-ve-btn--ghost" id="ts-ve-exit">Exit</button>`
      }
    </div>
  `;
  document.body.prepend(bar);

  bar.querySelector("#ts-ve-page-select")?.addEventListener("change", (e) => {
    if (e.target?.value) {
      window.location.href = e.target.value;
    }
  });

  const saveBtn = bar.querySelector("#ts-ve-save");
  const updateSaveLabel = () => {
    const count = dirtySections.size;
    saveBtn.textContent = count > 0 ? `Save & Publish (${count})` : "Saved ✓";
  };
  saveBtn.textContent = "Save & Publish";

  async function persistSectionPayload(sec) {
    if (sec === "home") {
      await saveCmsSection("home", {
        heroSlides: draft.heroSlides,
        mobilePromoCards: draft.mobilePromoCards,
        homeSections: draft.homeSections
      });
    } else if (sec === "site") {
      await saveCmsSection("site", {
        siteSettings: draft.siteSettings,
        navigation: draft.navigation
      });
    } else if (sec === "catalog") {
      await saveCmsSection("catalog", {
        categories: draft.categories,
        products: draft.products
      });
    } else if (sec === "content") {
      await saveCmsSection("content", {
        clientLogos: draft.clientLogos,
        testimonials: draft.testimonials,
        faqs: draft.faqs
      });
    } else if (sec === "pages") {
      await saveCmsSection("pages", {
        pages: draft.pages
      });
    }
  }

  async function publishDirtySections(fallbackSection = "home") {
    saveBtn.disabled = true;
    saveBtn.textContent = "Saving...";
    try {
      const sectionsToSave = dirtySections.size > 0 ? Array.from(dirtySections) : [fallbackSection];
      for (const sec of sectionsToSave) {
        await persistSectionPayload(sec);
        dirtySections.delete(sec);
      }
      updateSaveLabel();
      showToast("Saved & published to live website!", "success", 3500);
      return true;
    } catch (err) {
      const msg = String(err?.message || "");
      if (err?.code === "permission-denied" || msg.toLowerCase().includes("permission")) {
        showRulesHelpModal();
      }
      showToast(msg || "Failed to save changes to Firestore.", "error", 6500);
      return false;
    } finally {
      saveBtn.disabled = false;
      if (dirtySections.size > 0) {
        updateSaveLabel();
      }
    }
  }

  bar.querySelector("#ts-ve-exit")?.addEventListener("click", async () => {
    if (dirtySections.size > 0) {
      const ok = await publishDirtySections();
      if (!ok) return;
    }
    const url = new URL(window.location.href);
    url.searchParams.delete("edit");
    window.location.href = url.toString();
  });

  saveBtn?.addEventListener("click", () => {
    publishDirtySections("home");
  });

  function openEditModal(el) {
    const path = el.getAttribute("data-cms-path");
    const type = el.getAttribute("data-cms-type") || "text";
    const section = inferSectionFromPath(path, el.getAttribute("data-cms-section"));
    const label = el.getAttribute("data-cms-label") || path;
    if (!path) return;

    const currentVal = String(getByPath(draft, path) ?? "");
    const backdrop = document.createElement("div");
    backdrop.className = "ts-ve-modal-backdrop";

    if (type === "image") {
      backdrop.innerHTML = `
        <div class="ts-ve-modal" role="dialog" aria-modal="true">
          <div class="ts-ve-modal__head">
            <span>Edit Image: ${escapeHtml(label)}</span>
            <button type="button" class="ts-ve-btn ts-ve-btn--ghost" data-ve-close style="padding:4px 9px;">✕</button>
          </div>
          <div class="ts-ve-modal__body">
            ${currentVal ? `<img class="ts-ve-preview" id="ts-ve-img-preview" src="${escapeHtml(resolveAssetUrl(currentVal))}" alt="" />` : `<div class="ts-ve-preview" id="ts-ve-img-preview" style="display:flex;align-items:center;justify-content:center;color:#777;height:120px;">No image</div>`}
            <div>
              <label style="display:block;font-size:0.82rem;font-weight:700;margin-bottom:6px;">Upload New Image</label>
              <div style="display:flex;gap:8px;align-items:center;">
                <input type="file" id="ts-ve-file" accept="image/*" style="flex:1;font-size:0.82rem;" />
                <button type="button" class="ts-ve-btn ts-ve-btn--save" id="ts-ve-upload-btn">Upload &amp; Save</button>
              </div>
            </div>
            <div>
              <label style="display:block;font-size:0.82rem;font-weight:700;margin-bottom:6px;">Or Image URL</label>
              <input type="text" id="ts-ve-url" class="ts-input" value="${escapeHtml(currentVal)}" placeholder="https://... or /images/..." />
            </div>
          </div>
          <div class="ts-ve-modal__foot">
            <button type="button" class="ts-ve-btn ts-ve-btn--danger" id="ts-ve-delete">Delete Image</button>
            <div style="display:flex;gap:8px;">
              <button type="button" class="ts-ve-btn ts-ve-btn--ghost" style="color:#111;background:#e5e5e5;" data-ve-close>Cancel</button>
              <button type="button" class="ts-ve-btn ts-ve-btn--save" id="ts-ve-apply">Apply &amp; Save</button>
            </div>
          </div>
        </div>
      `;
    } else {
      backdrop.innerHTML = `
        <div class="ts-ve-modal" role="dialog" aria-modal="true">
          <div class="ts-ve-modal__head">
            <span>Edit Text: ${escapeHtml(label)}</span>
            <button type="button" class="ts-ve-btn ts-ve-btn--ghost" data-ve-close style="padding:4px 9px;">✕</button>
          </div>
          <div class="ts-ve-modal__body">
            <textarea id="ts-ve-textarea" class="ts-textarea" style="min-height:110px;">${escapeHtml(currentVal)}</textarea>
          </div>
          <div class="ts-ve-modal__foot">
            <button type="button" class="ts-ve-btn ts-ve-btn--danger" id="ts-ve-delete">Delete Text</button>
            <div style="display:flex;gap:8px;">
              <button type="button" class="ts-ve-btn ts-ve-btn--ghost" style="color:#111;background:#e5e5e5;" data-ve-close>Cancel</button>
              <button type="button" class="ts-ve-btn ts-ve-btn--save" id="ts-ve-apply">Apply &amp; Save</button>
            </div>
          </div>
        </div>
      `;
    }

    const closeModal = () => backdrop.remove();
    let mouseDownOnBackdrop = false;
    backdrop.addEventListener("mousedown", (e) => {
      mouseDownOnBackdrop = e.target === backdrop;
    });
    backdrop.addEventListener("click", (e) => {
      if (e.target.closest("[data-ve-close]")) {
        closeModal();
        return;
      }
      if (mouseDownOnBackdrop && e.target === backdrop) {
        closeModal();
      }
      mouseDownOnBackdrop = false;
    });

    const applyValue = async (nextVal) => {
      setByPath(draft, path, nextVal);

      // Keep linked fields synced when edited visually
      if (path === "siteSettings.whatsapp" || path === "siteSettings.phone") {
        const wa = deriveWhatsAppFields(draft.siteSettings?.whatsapp || draft.siteSettings?.phone);
        if (wa) {
          Object.assign(draft.siteSettings, wa);
        }
      }
      if (path === "siteSettings.headerCtaText" && draft.navigation?.ctaButton) {
        draft.navigation.ctaButton.label = nextVal;
      }
      if (path === "homeSections.welcomeAbout.imageUrl") {
        draft.homeSections.welcomeAbout.primaryImageUrl = nextVal;
      }
      if (path.startsWith("pages.customOrders.") && draft.pages?.getAQuote) {
        const subKey = path.slice("pages.customOrders.".length);
        if (!subKey.includes(".")) {
          draft.pages.getAQuote[subKey] = nextVal;
        }
      }

      dirtySections.add(section);
      updateSaveLabel();

      // Update ALL elements on the current page sharing the same data-cms-path!
      document.querySelectorAll(`[data-cms-path="${CSS.escape(path)}"]`).forEach((node) => {
        if (type === "image") {
          if (node.tagName === "IMG") {
            node.src = nextVal ? resolveAssetUrl(nextVal) : "";
            node.style.opacity = nextVal ? "1" : "0.15";
          }
        } else if (node.classList.contains("ts-need-heading")) {
          node.innerHTML = formatHighlightHeadingHtml(nextVal);
        } else {
          node.textContent = nextVal;
        }
      });

      closeModal();
      await publishDirtySections(section);
    };

    backdrop.querySelector("#ts-ve-delete")?.addEventListener("click", () => applyValue(""));

    if (type === "image") {
      let pendingUploadPromise = null;
      let uploadedFileRef = null;
      let uploadedAssetUrl = "";

      const setPreviewSrc = (previewUrl) => {
        const prev = backdrop.querySelector("#ts-ve-img-preview");
        if (!prev) return;
        if (prev.tagName === "IMG") {
          prev.src = previewUrl;
        } else {
          const img = document.createElement("img");
          img.className = "ts-ve-preview";
          img.id = "ts-ve-img-preview";
          img.src = previewUrl;
          prev.replaceWith(img);
        }
      };

      const ensureSelectedFileUploaded = async () => {
        const file = backdrop.querySelector("#ts-ve-file")?.files?.[0];
        if (!file) return null;
        if (uploadedFileRef === file && uploadedAssetUrl) {
          return uploadedAssetUrl;
        }
        if (pendingUploadPromise && uploadedFileRef === file) {
          return pendingUploadPromise;
        }
        uploadedFileRef = file;
        const uploadBtn = backdrop.querySelector("#ts-ve-upload-btn");
        const applyBtn = backdrop.querySelector("#ts-ve-apply");
        if (uploadBtn) {
          uploadBtn.disabled = true;
          uploadBtn.textContent = "Uploading...";
        }
        if (applyBtn) {
          applyBtn.disabled = true;
          applyBtn.textContent = "Uploading...";
        }
        pendingUploadPromise = uploadMediaFile(file)
          .then((asset) => {
            uploadedAssetUrl = asset.url;
            const urlInput = backdrop.querySelector("#ts-ve-url");
            if (urlInput) urlInput.value = asset.url;
            setPreviewSrc(resolveAssetUrl(asset.url));
            return asset.url;
          })
          .finally(() => {
            if (uploadBtn) {
              uploadBtn.disabled = false;
              uploadBtn.textContent = "Upload & Save";
            }
            if (applyBtn) {
              applyBtn.disabled = false;
              applyBtn.textContent = "Apply & Save";
            }
          });
        return pendingUploadPromise;
      };

      // Instant local preview + background Cloudinary upload as soon as user chooses a file
      backdrop.querySelector("#ts-ve-file")?.addEventListener("change", (e) => {
        const file = e.target?.files?.[0];
        if (!file) return;
        uploadedFileRef = null;
        uploadedAssetUrl = "";
        const localBlobUrl = URL.createObjectURL(file);
        setPreviewSrc(localBlobUrl);
        ensureSelectedFileUploaded().catch((err) => {
          showToast(err?.message || "Upload failed.", "error");
        });
      });

      const handleImageSaveClick = async () => {
        try {
          const file = backdrop.querySelector("#ts-ve-file")?.files?.[0];
          if (file) {
            const cloudUrl = await ensureSelectedFileUploaded();
            if (cloudUrl) {
              await applyValue(cloudUrl);
              return;
            }
          }
          const nextUrl = backdrop.querySelector("#ts-ve-url")?.value?.trim() || "";
          await applyValue(nextUrl);
        } catch (err) {
          showToast(err?.message || "Image upload failed.", "error");
        }
      };

      backdrop.querySelector("#ts-ve-upload-btn")?.addEventListener("click", handleImageSaveClick);
      backdrop.querySelector("#ts-ve-apply")?.addEventListener("click", handleImageSaveClick);
    } else {
      backdrop.querySelector("#ts-ve-apply")?.addEventListener("click", () => {
        const nextText = backdrop.querySelector("#ts-ve-textarea")?.value?.trim() || "";
        applyValue(nextText);
      });
    }

    document.body.appendChild(backdrop);
  }

  document.addEventListener(
    "click",
    (e) => {
      if (e.target.closest(".ts-ve-bar") || e.target.closest(".ts-ve-modal-backdrop")) return;
      const editable = e.target.closest("[data-cms-path]");
      if (!editable) return;
      e.preventDefault();
      e.stopPropagation();
      openEditModal(editable);
    },
    true
  );
}
