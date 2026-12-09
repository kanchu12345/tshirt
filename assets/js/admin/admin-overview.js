/**
 * Thread & Stitch Admin — #overview Tab (KPIs + Inquiries, Quotes & Orders Inbox)
 */

import { deleteInquiry, listInquiries, updateInquiry } from "../cms-client.js";
import { formatLkr } from "../format.js";
import { escapeHtml } from "../store.js";

const STATUS_OPTIONS = [
  "NEW",
  "REVIEWING",
  "QUOTED",
  "IN_PRODUCTION",
  "RESPONDED",
  "COMPLETED",
  "CANCELLED"
];

function badgeClass(status) {
  if (status === "NEW") return "admin-badge--new";
  if (status === "COMPLETED" || status === "RESPONDED") return "admin-badge--done";
  if (status === "CANCELLED") return "admin-badge--err";
  return "admin-badge--warn";
}

export async function renderAdminOverview(container, ctx) {
  let inquiries = [];
  let loadError = null;
  let filterType = "";
  let filterStatus = "";
  let searchQ = "";
  let selectedId = null;

  async function load() {
    loadError = null;
    try {
      inquiries = await listInquiries();
    } catch (err) {
      loadError = err?.message || "Unable to fetch inquiries.";
    }
  }

  await load();

  function render() {
    const cms = ctx.cms || {};
    const symbol = cms.siteSettings?.currencySymbol || "Rs.";
    const filtered = inquiries.filter((row) => {
      if (filterType && row.type !== filterType) return false;
      if (filterStatus && row.status !== filterStatus) return false;
      if (searchQ) {
        const needle = searchQ.toLowerCase();
        const hay = `${row.referenceNumber} ${row.name} ${row.phone} ${row.email || ""} ${row.company || ""} ${row.message || ""}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });

    const newQuotes = inquiries.filter((i) => i.type === "quote" && i.status === "NEW").length;
    const newOrders = inquiries.filter((i) => i.type === "order" && i.status === "NEW").length;
    const selected = inquiries.find((i) => i.id === selectedId) || null;

    container.innerHTML = `
      <!-- Quick Action Guide Cards -->
      <div class="admin-grid-3" style="margin-bottom:20px;">
        <a href="#catalog" class="admin-panel" style="margin:0;text-decoration:none;border-left:4px solid #B3D236;display:block;transition:transform 120ms ease;">
          <div style="font-weight:800;font-size:0.98rem;color:var(--bb-navy-deep);">👕 T-Shirts &amp; Categories</div>
          <p class="text-secondary" style="margin:6px 0 0;font-size:0.82rem;">Add T-shirts, colour photos, prices &amp; menu categories (${(cms.products || []).length} products, ${(cms.categories || []).length} categories).</p>
        </a>
        <a href="#pages" class="admin-panel" style="margin:0;text-decoration:none;border-left:4px solid var(--bb-cobalt);display:block;transition:transform 120ms ease;">
          <div style="font-weight:800;font-size:0.98rem;color:var(--bb-navy-deep);">🎨 Edit Website Pages Visually</div>
          <p class="text-secondary" style="margin:6px 0 0;font-size:0.82rem;">See any page live (Home, About, Size Guide, Gallery, Contact) and click text or photos to edit.</p>
        </a>
        <a href="#settings" class="admin-panel" style="margin:0;text-decoration:none;border-left:4px solid #10B981;display:block;transition:transform 120ms ease;">
          <div style="font-weight:800;font-size:0.98rem;color:var(--bb-navy-deep);">⚙️ Logo, Phone &amp; Address</div>
          <p class="text-secondary" style="margin:6px 0 0;font-size:0.82rem;">Change once &rarr; automatically updates Header, Footer, Contact Page, Map &amp; WhatsApp buttons.</p>
        </a>
      </div>

      <div class="admin-kpi-grid">
        <div class="admin-kpi-card">
          <div class="admin-kpi-card__label">Active Products</div>
          <div class="admin-kpi-card__val">${(cms.products || []).length}</div>
        </div>
        <div class="admin-kpi-card">
          <div class="admin-kpi-card__label">Media Assets</div>
          <div class="admin-kpi-card__val">${(cms.mediaLibrary || []).length}</div>
        </div>
        <div class="admin-kpi-card">
          <div class="admin-kpi-card__label">New Bulk Quotes</div>
          <div class="admin-kpi-card__val">${newQuotes}</div>
        </div>
        <div class="admin-kpi-card">
          <div class="admin-kpi-card__label">New Checkout Orders</div>
          <div class="admin-kpi-card__val">${newOrders}</div>
        </div>
      </div>

      ${loadError ? `<div class="ts-alert ts-alert--error" style="margin-bottom:16px;">${escapeHtml(loadError)}</div>` : ""}

      <div class="admin-panel">
        <div class="admin-panel__head">
          <h2>Inquiries, Quotes &amp; Orders Inbox (${filtered.length})</h2>
          <button type="button" id="ov-refresh-btn" class="btn btn-subtle btn-sm">Refresh Inbox</button>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px;">
          <div class="admin-subtabs" style="margin:0;">
            <button type="button" class="admin-subtab ${!filterType ? "is-active" : ""}" data-ov-type="">All (${inquiries.length})</button>
            <button type="button" class="admin-subtab ${filterType === "quote" ? "is-active" : ""}" data-ov-type="quote">Bulk Quotes</button>
            <button type="button" class="admin-subtab ${filterType === "order" ? "is-active" : ""}" data-ov-type="order">Orders</button>
            <button type="button" class="admin-subtab ${filterType === "contact" ? "is-active" : ""}" data-ov-type="contact">Contact</button>
          </div>
          <select id="ov-status-filter" class="ts-select" style="width:auto;min-height:40px;font-size:0.85rem;">
            <option value="">All Statuses</option>
            ${STATUS_OPTIONS.map((s) => `<option value="${s}" ${filterStatus === s ? "selected" : ""}>${s}</option>`).join("")}
          </select>
          <input type="search" id="ov-search" class="ts-input" style="flex:1;min-width:180px;min-height:40px;font-size:0.875rem;" value="${escapeHtml(searchQ)}" placeholder="Search name, ref, 07X mobile..." />
        </div>

        ${
          filtered.length === 0
            ? `<p class="text-muted" style="text-align:center;padding:28px 12px;">No inquiries match your current filter.</p>`
            : `
            <div class="ts-table-wrap">
              <table class="ts-table">
                <thead>
                  <tr>
                    <th>Ref</th>
                    <th>Type</th>
                    <th>Customer</th>
                    <th>Summary</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${filtered
                    .map(
                      (r) => `
                      <tr>
                        <td class="font-mono" style="font-weight:700;white-space:nowrap;">${escapeHtml(r.referenceNumber || r.id)}</td>
                        <td style="text-transform:uppercase;font-size:0.75rem;font-weight:700;">${escapeHtml(r.type)}</td>
                        <td>
                          <strong>${escapeHtml(r.name)}</strong><br/>
                          <span class="font-mono text-muted" style="font-size:0.78rem;">${escapeHtml(r.phone)}</span>
                        </td>
                        <td style="max-width:260px;font-size:0.82rem;">
                          ${
                            r.type === "order"
                              ? `${(r.items || []).length} item(s) · <strong class="font-mono">${escapeHtml(formatLkr(r.grandTotalLkr || 0, symbol))}</strong>`
                              : r.type === "quote"
                              ? `${escapeHtml(r.garmentStyle || r.category || "Quote")} · ${escapeHtml(r.quantity || "")} pcs (${escapeHtml(r.printMethod || "")})`
                              : escapeHtml((r.message || "").slice(0, 75))
                          }
                        </td>
                        <td><span class="admin-badge ${badgeClass(r.status)}">${escapeHtml(r.status)}</span></td>
                        <td class="font-mono text-muted" style="font-size:0.75rem;white-space:nowrap;">${escapeHtml(String(r.createdAt || "").slice(0, 10))}</td>
                        <td style="white-space:nowrap;">
                          <button type="button" class="btn btn-primary btn-sm" data-ov-open="${escapeHtml(r.id)}">Manage</button>
                        </td>
                      </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>`
        }
      </div>

      ${
        selected
          ? `
          <div class="admin-panel" style="border-top:4px solid var(--bb-cobalt);">
            <div class="admin-panel__head">
              <h3>Manage ${escapeHtml(selected.referenceNumber || selected.id)} (${escapeHtml(selected.type)})</h3>
              <button type="button" id="ov-close-detail" class="btn btn-subtle btn-sm">Close</button>
            </div>
            <div class="admin-grid-2">
              <div style="font-size:0.875rem;display:flex;flex-direction:column;gap:8px;">
                <div><strong>Customer:</strong> ${escapeHtml(selected.name)}</div>
                <div><strong>Mobile:</strong> <span class="font-mono">${escapeHtml(selected.phone)}</span></div>
                ${selected.email ? `<div><strong>Email:</strong> ${escapeHtml(selected.email)}</div>` : ""}
                ${selected.company ? `<div><strong>Company:</strong> ${escapeHtml(selected.company)}</div>` : ""}
                ${selected.garmentStyle ? `<div><strong>Garment:</strong> ${escapeHtml(selected.garmentStyle)} (${escapeHtml(selected.category || "")})</div>` : ""}
                ${selected.printMethod ? `<div><strong>Print Method:</strong> ${escapeHtml(selected.printMethod)} · Qty: ${escapeHtml(selected.quantity || "")}</div>` : ""}
                ${selected.estimate ? `<div><strong>Auto Estimate:</strong> <span class="font-mono">${escapeHtml(formatLkr(selected.estimate.totalLowLkr, symbol))} – ${escapeHtml(formatLkr(selected.estimate.totalHighLkr, symbol))}</span></div>` : ""}
                ${selected.address ? `<div><strong>Delivery:</strong> ${escapeHtml(selected.address)}, ${escapeHtml(selected.city || "")}, ${escapeHtml(selected.district || "")} (${escapeHtml(selected.paymentMethod || "")})</div>` : ""}
                ${
                  Array.isArray(selected.items) && selected.items.length
                    ? `<div><strong>Items:</strong><ul style="margin:4px 0 0;padding-left:18px;">${selected.items
                        .map((i) => `<li>${escapeHtml(i.title)} (${escapeHtml(i.color)}/${escapeHtml(i.size)}) × ${escapeHtml(i.quantity)}</li>`)
                        .join("")}</ul></div>`
                    : ""
                }
                ${selected.message ? `<div><strong>Message / Notes:</strong><p style="margin:4px 0 0;padding:10px;background:var(--bb-ice);border-radius:var(--radius-sm);">${escapeHtml(selected.message)}</p></div>` : ""}
              </div>

              <div class="ts-form-grid">
                <div class="ts-field">
                  <label class="ts-label" for="ov-edit-status">Status</label>
                  <select id="ov-edit-status" class="ts-select">
                    ${STATUS_OPTIONS.map((s) => `<option value="${s}" ${selected.status === s ? "selected" : ""}>${s}</option>`).join("")}
                  </select>
                </div>
                <div class="ts-field">
                  <label class="ts-label" for="ov-edit-notes">Internal Admin Notes</label>
                  <textarea id="ov-edit-notes" class="ts-textarea" placeholder="Quote sent, deposit received, production slot...">${escapeHtml(selected.adminNotes || "")}</textarea>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:8px;">
                  <button type="button" id="ov-save-detail" class="btn btn-primary btn-sm">Save Status &amp; Notes</button>
                  ${
                    selected.whatsappSummaryUrl
                      ? `<a href="${escapeHtml(selected.whatsappSummaryUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">Reply on WhatsApp</a>`
                      : ""
                  }
                  <button type="button" id="ov-delete-detail" class="btn btn-danger btn-sm" style="margin-left:auto;">Delete Record</button>
                </div>
              </div>
            </div>
          </div>`
          : ""
      }
    `;

    container.querySelector("#ov-refresh-btn")?.addEventListener("click", async () => {
      await load();
      render();
    });
    container.querySelectorAll("[data-ov-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        filterType = btn.getAttribute("data-ov-type") || "";
        render();
      });
    });
    container.querySelector("#ov-status-filter")?.addEventListener("change", (e) => {
      filterStatus = e.target.value;
      render();
    });
    container.querySelector("#ov-search")?.addEventListener("input", (e) => {
      searchQ = e.target.value;
      render();
    });
    container.querySelectorAll("[data-ov-open]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedId = btn.getAttribute("data-ov-open");
        render();
      });
    });
    container.querySelector("#ov-close-detail")?.addEventListener("click", () => {
      selectedId = null;
      render();
    });
    container.querySelector("#ov-save-detail")?.addEventListener("click", async () => {
      if (!selected) return;
      const status = container.querySelector("#ov-edit-status")?.value;
      const adminNotes = container.querySelector("#ov-edit-notes")?.value;
      try {
        await updateInquiry(selected.id, { status, adminNotes });
        ctx.showToast("Inquiry updated!", "success");
        await load();
        render();
      } catch (err) {
        ctx.showToast(err?.message || "Update failed.", "error");
      }
    });
    container.querySelector("#ov-delete-detail")?.addEventListener("click", async () => {
      if (!selected) return;
      if (!window.confirm(`Delete ${selected.referenceNumber || selected.id}?`)) return;
      try {
        await deleteInquiry(selected.id);
        selectedId = null;
        ctx.showToast("Inquiry deleted.", "success");
        await load();
        render();
      } catch (err) {
        ctx.showToast(err?.message || "Delete failed.", "error");
      }
    });
  }

  render();
}
