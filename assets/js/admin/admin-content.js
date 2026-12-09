/**
 * Thread & Stitch Admin — #content Tab (Client Logos, Testimonials & FAQs CRUD)
 */

import { makeId } from "../format.js";
import { escapeHtml } from "../store.js";

export async function renderAdminContent(container, ctx) {
  const clientLogos = structuredClone(ctx.cms?.clientLogos || []);
  const testimonials = structuredClone(ctx.cms?.testimonials || []);
  const faqs = structuredClone(ctx.cms?.faqs || []);
  let subtab = "clients";

  function syncActive() {
    if (subtab === "clients") {
      container.querySelectorAll("[data-cli-idx]").forEach((el) => {
        const i = Number(el.getAttribute("data-cli-idx"));
        if (!clientLogos[i]) return;
        clientLogos[i].name = el.querySelector("[data-f='name']")?.value?.trim() || "";
        clientLogos[i].industry = el.querySelector("[data-f='industry']")?.value?.trim() || "";
        clientLogos[i].imageUrl = el.querySelector(`#cli-img-${i}`)?.value?.trim() || "";
        clientLogos[i].alt = el.querySelector("[data-f='alt']")?.value?.trim() || "";
      });
    } else if (subtab === "testimonials") {
      container.querySelectorAll("[data-test-idx]").forEach((el) => {
        const i = Number(el.getAttribute("data-test-idx"));
        if (!testimonials[i]) return;
        testimonials[i].authorName = el.querySelector("[data-f='authorName']")?.value?.trim() || "";
        testimonials[i].role = el.querySelector("[data-f='role']")?.value?.trim() || "";
        testimonials[i].company = el.querySelector("[data-f='company']")?.value?.trim() || "";
        testimonials[i].location = el.querySelector("[data-f='location']")?.value?.trim() || "";
        testimonials[i].rating = Number(el.querySelector("[data-f='rating']")?.value || 5);
        testimonials[i].headline = el.querySelector("[data-f='headline']")?.value?.trim() || "";
        testimonials[i].quote = el.querySelector("[data-f='quote']")?.value?.trim() || "";
        testimonials[i].avatarUrl = el.querySelector(`#test-img-${i}`)?.value?.trim() || "";
        testimonials[i].featured = Boolean(el.querySelector("[data-f='featured']")?.checked);
      });
    } else if (subtab === "faqs") {
      container.querySelectorAll("[data-faq-idx]").forEach((el) => {
        const i = Number(el.getAttribute("data-faq-idx"));
        if (!faqs[i]) return;
        faqs[i].category = el.querySelector("[data-f='category']")?.value?.trim() || "Ordering & MOQ";
        faqs[i].displayOrder = Number(el.querySelector("[data-f='displayOrder']")?.value || i + 1);
        faqs[i].question = el.querySelector("[data-f='question']")?.value?.trim() || "";
        faqs[i].answer = el.querySelector("[data-f='answer']")?.value?.trim() || "";
      });
    }
  }

  function render() {
    container.innerHTML = `
      <div class="admin-subtabs">
        <button type="button" class="admin-subtab ${subtab === "clients" ? "is-active" : ""}" data-cnt-tab="clients">Client Logos (${clientLogos.length})</button>
        <button type="button" class="admin-subtab ${subtab === "testimonials" ? "is-active" : ""}" data-cnt-tab="testimonials">Testimonials (${testimonials.length})</button>
        <button type="button" class="admin-subtab ${subtab === "faqs" ? "is-active" : ""}" data-cnt-tab="faqs">FAQs (${faqs.length})</button>
      </div>

      <div class="admin-panel">
        <div class="admin-panel__head">
          <h2>${subtab === "clients" ? "Valued Customer Logos" : subtab === "testimonials" ? "Client Testimonials" : "Frequently Asked Questions"}</h2>
          <div style="display:flex;gap:8px;">
            <button type="button" id="cnt-add-btn" class="btn btn-outline-navy btn-sm">+ Add New</button>
            <button type="button" id="cnt-save-btn" class="btn btn-primary btn-sm">Save All Content</button>
          </div>
        </div>

        ${
          subtab === "clients"
            ? clientLogos
                .map(
                  (c, i) => `
                  <div class="admin-item-card" data-cli-idx="${i}">
                    <div class="admin-item-card__bar">
                      <strong>${escapeHtml(c.name || `Client ${i + 1}`)}</strong>
                      <button type="button" class="btn btn-danger btn-sm" data-del-cli="${i}">Delete</button>
                    </div>
                    <div class="admin-grid-2">
                      <div class="ts-field"><label class="ts-label">Client Name</label><input class="ts-input" data-f="name" value="${escapeHtml(c.name || "")}" /></div>
                      <div class="ts-field"><label class="ts-label">Industry</label><input class="ts-input" data-f="industry" value="${escapeHtml(c.industry || "")}" /></div>
                      ${ctx.renderMediaPickerField({ id: `cli-img-${i}`, label: "Client Logo Image", value: c.imageUrl || "" })}
                      <div class="ts-field"><label class="ts-label">Logo Alt Text</label><input class="ts-input" data-f="alt" value="${escapeHtml(c.alt || "")}" /></div>
                    </div>
                  </div>`
                )
                .join("")
            : subtab === "testimonials"
            ? testimonials
                .map(
                  (t, i) => `
                  <div class="admin-item-card" data-test-idx="${i}">
                    <div class="admin-item-card__bar">
                      <strong>${escapeHtml(t.authorName || `Review ${i + 1}`)}</strong>
                      <button type="button" class="btn btn-danger btn-sm" data-del-test="${i}">Delete</button>
                    </div>
                    <div class="admin-grid-3">
                      <div class="ts-field"><label class="ts-label">Author Name</label><input class="ts-input" data-f="authorName" value="${escapeHtml(t.authorName || "")}" /></div>
                      <div class="ts-field"><label class="ts-label">Role</label><input class="ts-input" data-f="role" value="${escapeHtml(t.role || "")}" /></div>
                      <div class="ts-field"><label class="ts-label">Company</label><input class="ts-input" data-f="company" value="${escapeHtml(t.company || "")}" /></div>
                      <div class="ts-field"><label class="ts-label">Location</label><input class="ts-input" data-f="location" value="${escapeHtml(t.location || "")}" /></div>
                      <div class="ts-field"><label class="ts-label">Rating (1-5)</label><input class="ts-input font-mono" type="number" min="1" max="5" data-f="rating" value="${escapeHtml(t.rating ?? 5)}" /></div>
                      <div class="ts-field" style="justify-content:end;"><label style="display:inline-flex;align-items:center;gap:8px;min-height:44px;font-weight:700;"><input type="checkbox" data-f="featured" ${t.featured !== false ? "checked" : ""} /> Featured on Home</label></div>
                    </div>
                    <div class="admin-grid-2" style="margin-top:12px;">
                      <div class="ts-field"><label class="ts-label">Headline</label><input class="ts-input" data-f="headline" value="${escapeHtml(t.headline || "")}" /></div>
                      ${ctx.renderMediaPickerField({ id: `test-img-${i}`, label: "Avatar Image", value: t.avatarUrl || "" })}
                      <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label">Quote</label><textarea class="ts-textarea" style="min-height:76px;" data-f="quote">${escapeHtml(t.quote || "")}</textarea></div>
                    </div>
                  </div>`
                )
                .join("")
            : faqs
                .map(
                  (f, i) => `
                  <div class="admin-item-card" data-faq-idx="${i}">
                    <div class="admin-item-card__bar">
                      <strong>FAQ #${i + 1} (${escapeHtml(f.category || "")})</strong>
                      <button type="button" class="btn btn-danger btn-sm" data-del-faq="${i}">Delete</button>
                    </div>
                    <div class="admin-grid-2">
                      <div class="ts-field"><label class="ts-label">Category</label><input class="ts-input" data-f="category" value="${escapeHtml(f.category || "")}" /></div>
                      <div class="ts-field"><label class="ts-label">Display Order</label><input class="ts-input font-mono" type="number" data-f="displayOrder" value="${escapeHtml(f.displayOrder ?? i + 1)}" /></div>
                      <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label">Question</label><input class="ts-input" data-f="question" value="${escapeHtml(f.question || "")}" /></div>
                      <div class="ts-field" style="grid-column:1/-1;"><label class="ts-label">Answer</label><textarea class="ts-textarea" style="min-height:80px;" data-f="answer">${escapeHtml(f.answer || "")}</textarea></div>
                    </div>
                  </div>`
                )
                .join("")
        }

        <div style="margin-top:18px;display:flex;justify-content:flex-end;">
          <button type="button" id="cnt-save-bottom" class="btn btn-primary btn-lg">Save &amp; Publish Content</button>
        </div>
      </div>
    `;

    ctx.bindMediaPickerButtons(container);

    container.querySelectorAll("[data-cnt-tab]").forEach((b) =>
      b.addEventListener("click", () => {
        syncActive();
        subtab = b.getAttribute("data-cnt-tab");
        render();
      })
    );

    container.querySelector("#cnt-add-btn")?.addEventListener("click", () => {
      syncActive();
      if (subtab === "clients") {
        clientLogos.unshift({ id: makeId("client"), name: "New Client", industry: "Corporate", imageUrl: "", alt: "" });
      } else if (subtab === "testimonials") {
        testimonials.unshift({
          id: makeId("test"),
          authorName: "Customer Name",
          role: "Manager",
          company: "Company",
          location: "Colombo",
          rating: 5,
          headline: "Great quality apparel",
          quote: "",
          avatarUrl: "",
          featured: true
        });
      } else {
        faqs.push({
          id: makeId("faq"),
          category: "Ordering & MOQ",
          question: "New question?",
          answer: "",
          displayOrder: faqs.length + 1
        });
      }
      render();
    });

    container.querySelectorAll("[data-del-cli]").forEach((b) =>
      b.addEventListener("click", () => {
        syncActive();
        clientLogos.splice(Number(b.getAttribute("data-del-cli")), 1);
        render();
      })
    );
    container.querySelectorAll("[data-del-test]").forEach((b) =>
      b.addEventListener("click", () => {
        syncActive();
        testimonials.splice(Number(b.getAttribute("data-del-test")), 1);
        render();
      })
    );
    container.querySelectorAll("[data-del-faq]").forEach((b) =>
      b.addEventListener("click", () => {
        syncActive();
        faqs.splice(Number(b.getAttribute("data-del-faq")), 1);
        render();
      })
    );

    const doSave = async () => {
      syncActive();
      try {
        await ctx.saveSection(
          "content",
          { clientLogos, testimonials, faqs },
          "Clients, Testimonials & FAQs saved!"
        );
      } catch (err) {
        ctx.showToast(err?.message || "Failed to save content.", "error");
      }
    };

    container.querySelector("#cnt-save-btn")?.addEventListener("click", doSave);
    container.querySelector("#cnt-save-bottom")?.addEventListener("click", doSave);
  }

  render();
}
