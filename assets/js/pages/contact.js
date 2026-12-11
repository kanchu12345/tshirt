/**
 * Thread & Stitch — Contact Page Controller (100% CMS-Driven)
 */

import { submitInquiry } from "../cms-client.js";
import { buildWhatsAppUrl, isValidSriLankaMobile } from "../format.js";
import { resolveAssetUrl, resolveRouteHref } from "../path-utils.js";
import { initStorefrontShell } from "../shell.js?v=20261211u";
import { escapeHtml, showToast } from "../store.js";

async function initContactPage() {
  const { cms } = await initStorefrontShell({ activePage: "contact" });
  const main = document.getElementById("main-content");
  if (!main) return;

  const contact = cms.pages?.contact || {};
  const s = cms.siteSettings || {};
  const topFaqs = [...(cms.faqs || [])]
    .sort((a, b) => (Number(a.displayOrder) || 99) - (Number(b.displayOrder) || 99))
    .slice(0, 4);

  document.title = `${contact.heading || "Contact Us"} | ${s.brandName || "Thread & Stitch"}`;

  const waHref =
    s.whatsappUrl ||
    buildWhatsAppUrl(`Hi ${s.brandName || "Thread & Stitch"}, I have a question regarding custom apparel.`, s.whatsappInternational);
  const telHref = `tel:${String(s.phone || "").replace(/[^\d+]/g, "")}`;
  const topics = Array.isArray(contact.topicOptions) ? contact.topicOptions : [];

  const mapQuery = s.address || contact.mapEmbedQuery || "Homagama, Sri Lanka";

  main.innerHTML = `
    <section class="ts-page-hero dark-surface">
      ${
        contact.bannerImageUrl
          ? `<img class="ts-page-hero__bg" data-cms-path="pages.contact.bannerImageUrl" data-cms-type="image" data-cms-label="Contact Page Top Banner" src="${escapeHtml(resolveAssetUrl(contact.bannerImageUrl))}" alt="${escapeHtml(contact.bannerImageAlt || contact.heading || "")}" />`
          : ""
      }
      <div class="container-page ts-page-hero__inner">
        <nav class="ts-breadcrumbs" aria-label="Breadcrumb">
          <a href="${escapeHtml(resolveRouteHref("/"))}">Home</a>
          <span aria-hidden="true">/</span>
          <span>Contact Us</span>
        </nav>
        ${contact.eyebrow ? `<span class="bb-eyebrow-dark" data-cms-path="pages.contact.eyebrow" data-cms-label="Contact Top Small Label">${escapeHtml(contact.eyebrow)}</span>` : ""}
        <h1 class="heading-h1" data-cms-path="pages.contact.heading" data-cms-label="Contact Main Heading">${escapeHtml(contact.heading || "")}</h1>
        ${contact.subtitle ? `<p data-cms-path="pages.contact.subtitle" data-cms-label="Contact Subtitle">${escapeHtml(contact.subtitle)}</p>` : ""}
      </div>
    </section>

    <section class="section-pad section-ice">
      <div class="container-page">
        <div class="ts-split-2">
          <!-- Left: Workshop Details -->
          <div style="display:flex;flex-direction:column;gap:20px;">
            <div class="ts-card ts-card--navy dark-surface">
              <span class="bb-eyebrow-dark">${escapeHtml(s.city || "Workshop")}</span>
              <h2 class="heading-h3" style="color:#fff;margin-top:10px;" data-cms-path="pages.contact.contactDetailsHeading" data-cms-label="Contact Card Heading">${escapeHtml(contact.contactDetailsHeading || "Workshop & Direct Channels")}</h2>
              <div style="margin-top:16px;display:flex;flex-direction:column;gap:12px;font-size:0.9rem;color:var(--text-on-dark-body);">
                <div><strong style="color:#fff;">Address:</strong><br/><span data-cms-path="siteSettings.address" data-cms-label="Workshop Address (Auto-updates All Pages)">${escapeHtml(s.address || "")}</span></div>
                <div><strong style="color:#fff;">Phone / WhatsApp:</strong><br/><a href="${escapeHtml(telHref)}" class="font-mono" style="color:var(--bb-sky);" data-cms-path="siteSettings.phone" data-cms-label="Phone Number (Auto-updates All Pages)">${escapeHtml(s.phone || "")}</a> (<span data-cms-path="siteSettings.whatsapp" data-cms-label="WhatsApp Number (Auto-updates All Pages)">${escapeHtml(s.whatsapp || "")}</span>)</div>
                <div><strong style="color:#fff;">Email:</strong><br/><a href="mailto:${escapeHtml(s.email || "")}" style="color:var(--bb-sky);" data-cms-path="siteSettings.email" data-cms-label="Contact Email (Auto-updates All Pages)">${escapeHtml(s.email || "")}</a></div>
                <div><strong style="color:#fff;">Hours:</strong><br/><span data-cms-path="siteSettings.openingHours" data-cms-label="Opening Hours (Auto-updates All Pages)">${escapeHtml(s.openingHours || "")}</span></div>
                ${s.pickupNote ? `<div style="font-size:0.82rem;color:var(--bb-silver);" data-cms-path="siteSettings.pickupNote" data-cms-label="Workshop Pickup Note">${escapeHtml(s.pickupNote)}</div>` : ""}
              </div>
              <div style="margin-top:18px;display:flex;flex-wrap:wrap;gap:10px;">
                <a href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">WhatsApp Now</a>
                ${
                  contact.mapDirectionsUrl
                    ? `<a href="${escapeHtml(contact.mapDirectionsUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost-light btn-sm">Google Maps Directions</a>`
                    : ""
                }
              </div>
            </div>

            ${
              mapQuery
                ? `
                <div class="ts-card" style="padding:0;overflow:hidden;">
                  <iframe
                    title="${escapeHtml(s.brandName || "Thread & Stitch")} Workshop Map"
                    src="https://maps.google.com/maps?q=${encodeURIComponent(mapQuery.replace(/\+/g, " "))}&t=&z=14&ie=UTF8&iwloc=&output=embed"
                    style="width:100%;height:260px;border:0;display:block;"
                    loading="lazy"
                    referrerpolicy="no-referrer-when-downgrade"
                  ></iframe>
                </div>`
                : ""
            }
          </div>

          <!-- Right: Contact Form -->
          <div class="ts-card">
            <h2 class="heading-h2" data-cms-path="pages.contact.formHeading" data-cms-label="Contact Form Heading">${escapeHtml(contact.formHeading || "Send Us a Message")}</h2>
            <p class="text-secondary" style="margin:6px 0 20px;" data-cms-path="pages.contact.formSubheading" data-cms-label="Contact Form Subheading">${escapeHtml(contact.formSubheading || "")}</p>
            <div id="contact-feedback" aria-live="polite" style="margin-bottom:14px;"></div>

            <form id="ts-contact-form" class="ts-form-grid" novalidate>
              <div class="ts-form-grid ts-form-grid--2">
                <div class="ts-field">
                  <label class="ts-label" for="c-name">Full Name *</label>
                  <input class="ts-input" id="c-name" name="name" required placeholder="Your name" />
                </div>
                <div class="ts-field">
                  <label class="ts-label" for="c-phone">Mobile Number (Sri Lanka) *</label>
                  <input class="ts-input font-mono" id="c-phone" name="phone" required placeholder="074 113 4881" />
                </div>
              </div>

              <div class="ts-form-grid ts-form-grid--2">
                <div class="ts-field">
                  <label class="ts-label" for="c-email">Email</label>
                  <input class="ts-input" id="c-email" name="email" type="email" placeholder="Optional" />
                </div>
                <div class="ts-field">
                  <label class="ts-label" for="c-topic">Topic</label>
                  <select class="ts-select" id="c-topic" name="topic">
                    ${topics
                      .map((t) => `<option value="${escapeHtml(t.value)}">${escapeHtml(t.label)}</option>`)
                      .join("")}
                  </select>
                </div>
              </div>

              <div class="ts-field">
                <label class="ts-label" for="c-order">Order / Quote Reference (Optional)</label>
                <input class="ts-input font-mono" id="c-order" name="orderId" placeholder="e.g. TSQ-20261209-1234" />
              </div>

              <div class="ts-field">
                <label class="ts-label" for="c-message">Message *</label>
                <textarea class="ts-textarea" id="c-message" name="message" required placeholder="Tell us how we can help..."></textarea>
              </div>

              <button type="submit" id="c-submit-btn" class="btn btn-primary btn-lg btn-block">
                ${escapeHtml(contact.submitLabel || "Send Message")}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>

    ${
      topFaqs.length > 0
        ? `
        <section class="section-pad section-white">
          <div class="container-page">
            <div class="section-header section-header--center">
              <span class="bb-eyebrow-light">Quick Answers</span>
              <h2 class="heading-h2" style="margin-top:6px;">Common Questions Before Ordering</h2>
            </div>
            <div class="ts-faq-list" id="contact-faq-list">
              ${topFaqs
                .map(
                  (f, idx) => `
                  <div class="ts-faq-item ${idx === 0 ? "is-open" : ""}">
                    <button type="button" class="ts-faq-trigger" aria-expanded="${idx === 0 ? "true" : "false"}">
                      <span>${escapeHtml(f.question)}</span>
                      <svg class="ts-faq-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
                    </button>
                    <div class="ts-faq-body">${escapeHtml(f.answer)}</div>
                  </div>`
                )
                .join("")}
            </div>
          </div>
        </section>`
        : ""
    }
  `;

  document.querySelectorAll("#contact-faq-list .ts-faq-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".ts-faq-item");
      const open = item?.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  const form = document.getElementById("ts-contact-form");
  const feedback = document.getElementById("contact-feedback");

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    feedback.innerHTML = "";
    const fd = new FormData(form);
    const name = String(fd.get("name") || "").trim();
    const phone = String(fd.get("phone") || "").trim();
    const message = String(fd.get("message") || "").trim();

    if (name.length < 2) {
      feedback.innerHTML = `<div class="ts-alert ts-alert--error">Please enter your name.</div>`;
      return;
    }
    if (!isValidSriLankaMobile(phone)) {
      feedback.innerHTML = `<div class="ts-alert ts-alert--error">Please enter a valid Sri Lankan mobile number (e.g., 074 113 4881).</div>`;
      return;
    }
    if (message.length < 5) {
      feedback.innerHTML = `<div class="ts-alert ts-alert--error">Please enter a brief message.</div>`;
      return;
    }

    const btn = document.getElementById("c-submit-btn");
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Sending...";
    }

    try {
      const record = await submitInquiry({
        type: "contact",
        name,
        phone,
        email: fd.get("email"),
        topic: fd.get("topic"),
        orderId: fd.get("orderId"),
        message
      });
      showToast(`Inquiry ${record.referenceNumber} sent!`, "success");
      feedback.innerHTML = `
        <div class="ts-alert ts-alert--success">
          <strong>Message Received!</strong> Ref: <span class="font-mono">${escapeHtml(record.referenceNumber)}</span>
          <div style="margin-top:10px;">
            <a href="${escapeHtml(record.whatsappSummaryUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">Continue on WhatsApp</a>
          </div>
        </div>
      `;
      form.reset();
    } catch (err) {
      feedback.innerHTML = `<div class="ts-alert ts-alert--error">${escapeHtml(err?.message || "Failed to send message.")}</div>`;
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = contact.submitLabel || "Send Message";
      }
    }
  });
}

initContactPage().catch((err) => console.error("[ContactPage]", err));
