/**
 * Thread & Stitch Admin — #settings Tab (⚙️ Store Info, Logo & Contact)
 *
 * Single Source of Truth Editor:
 * Entering Brand Name, Logo, Phone, WhatsApp, Address, Opening Hours, or Delivery Fees
 * ONCE here automatically updates EVERY page across the entire website!
 */

import { deriveWhatsAppFields } from "../cms-client.js";
import { makeId } from "../format.js";
import { escapeHtml } from "../store.js";

export async function renderAdminSettings(container, ctx) {
  const s = structuredClone(ctx.cms?.siteSettings || {});
  const nav = structuredClone(ctx.cms?.navigation || {});
  s.socialLinks = s.socialLinks || {};
  s.announcementBar = s.announcementBar || {};
  s.shipping = s.shipping || {};
  s.seoDefaults = s.seoDefaults || {};
  nav.utilityLinks = Array.isArray(nav.utilityLinks) ? nav.utilityLinks : [];

  function render() {
    container.innerHTML = `
      <form id="admin-settings-form">
        <!-- 1. Brand Name & Logo -->
        <div class="admin-panel">
          <div class="admin-panel__head">
            <div>
              <h2 style="margin:0;">🏷️ Store Name &amp; Logo</h2>
              <p class="text-muted" style="margin:4px 0 0;font-size:0.82rem;">✓ Auto-updates Header, Footer, Homepage Welcome section &amp; Browser Tab Titles.</p>
            </div>
            <button type="submit" class="btn btn-primary btn-sm">Save Store Info</button>
          </div>
          <div class="admin-grid-2">
            <div class="ts-field">
              <label class="ts-label" for="s-brandName">Store / Brand Name *</label>
              <input class="ts-input" id="s-brandName" value="${escapeHtml(s.brandName || "")}" required />
            </div>
            <div class="ts-field">
              <label class="ts-label" for="s-tagline">Short Tagline</label>
              <input class="ts-input" id="s-tagline" value="${escapeHtml(s.tagline || "")}" />
            </div>
            ${ctx.renderMediaPickerField({ id: "s-logoImageUrl", label: "Store Logo Photo", value: s.logoImageUrl || "" })}
            ${ctx.renderMediaPickerField({ id: "s-faviconUrl", label: "Browser Tab Icon (Favicon)", value: s.faviconUrl || "" })}
          </div>
        </div>

        <!-- 2. Phone, WhatsApp & Address (Single Source of Truth!) -->
        <div class="admin-panel">
          <div class="admin-panel__head">
            <div>
              <h2 style="margin:0;">📞 Phone, WhatsApp &amp; Workshop Address</h2>
              <p class="text-muted" style="margin:4px 0 0;font-size:0.82rem;">✓ Enter once &rarr; automatically updates Top Bar, Footer, Contact Page + Google Map, About Us, Quote Page, Checkout &amp; all WhatsApp buttons!</p>
            </div>
          </div>
          <div class="admin-grid-2">
            <div class="ts-field">
              <label class="ts-label" for="s-phone">Phone Number (Display &amp; Call Button)</label>
              <input class="ts-input font-mono" id="s-phone" value="${escapeHtml(s.phone || "")}" placeholder="+94 74 113 4881" />
            </div>
            <div class="ts-field">
              <label class="ts-label" for="s-whatsapp">WhatsApp Number (Auto-generates all WhatsApp links!)</label>
              <input class="ts-input font-mono" id="s-whatsapp" value="${escapeHtml(s.whatsapp || "")}" placeholder="074 113 4881" />
            </div>
            <div class="ts-field">
              <label class="ts-label" for="s-email">Email Address</label>
              <input class="ts-input" id="s-email" type="email" value="${escapeHtml(s.email || "")}" />
            </div>
            <div class="ts-field">
              <label class="ts-label" for="s-openingHours">Opening Hours</label>
              <input class="ts-input" id="s-openingHours" value="${escapeHtml(s.openingHours || "")}" placeholder="Monday to Saturday: 9:00 AM to 6:30 PM" />
            </div>
            <div class="ts-field" style="grid-column:1/-1;">
              <label class="ts-label" for="s-address">Full Workshop / Store Address (Also updates Google Map automatically)</label>
              <input class="ts-input" id="s-address" value="${escapeHtml(s.address || "")}" placeholder="Galwila Road, Homagama, Sri Lanka" />
            </div>
            <div class="ts-field">
              <label class="ts-label" for="s-facebook">Facebook Page Link</label>
              <input class="ts-input" id="s-facebook" value="${escapeHtml(s.socialLinks.facebook || "")}" placeholder="https://facebook.com/..." />
            </div>
            <div class="ts-field">
              <label class="ts-label" for="s-instagram">Instagram Page Link</label>
              <input class="ts-input" id="s-instagram" value="${escapeHtml(s.socialLinks.instagram || "")}" placeholder="https://instagram.com/..." />
            </div>
          </div>
        </div>

        <!-- 3. Delivery Fees, Top Announcement & Header Button -->
        <div class="admin-panel">
          <div class="admin-panel__head">
            <div>
              <h2 style="margin:0;">🚚 Delivery Fees &amp; Top Bar</h2>
              <p class="text-muted" style="margin:4px 0 0;font-size:0.82rem;">✓ Delivery fees automatically apply in the Shopping Cart &amp; Checkout page.</p>
            </div>
          </div>
          <div class="admin-grid-2">
            <div class="ts-field" style="grid-column:1/-1;">
              <label class="ts-label" for="s-annPrimary">Top Dark Bar Announcement Text</label>
              <input class="ts-input" id="s-annPrimary" value="${escapeHtml(s.announcementBar.primary || "")}" />
            </div>
            <div class="ts-field">
              <label class="ts-label" for="s-headerCtaText">Top-Right Green Button Text</label>
              <input class="ts-input" id="s-headerCtaText" value="${escapeHtml(s.headerCtaText || nav.ctaButton?.label || "Get a Quote")}" />
            </div>
            <div class="ts-field">
              <label class="ts-label" for="s-freeThreshold">Free Colombo Delivery Minimum Order (Rs.)</label>
              <input class="ts-input font-mono" type="number" id="s-freeThreshold" value="${escapeHtml(s.shipping.freeThresholdLkr ?? 7500)}" />
            </div>
            <div class="ts-field">
              <label class="ts-label" for="s-colomboFee">Colombo Delivery Fee (Rs.)</label>
              <input class="ts-input font-mono" type="number" id="s-colomboFee" value="${escapeHtml(s.shipping.colomboFeeLkr ?? 350)}" />
            </div>
            <div class="ts-field">
              <label class="ts-label" for="s-outstationFee">Outstation Delivery Fee (Rs.)</label>
              <input class="ts-input font-mono" type="number" id="s-outstationFee" value="${escapeHtml(s.shipping.outstationFeeLkr ?? 550)}" />
            </div>
            <div class="ts-field" style="grid-column:1/-1;">
              <label class="ts-label" for="s-footerDesc">Footer Store Summary Paragraph</label>
              <textarea class="ts-textarea" style="min-height:70px;" id="s-footerDesc">${escapeHtml(s.footerDescription || "")}</textarea>
            </div>
          </div>
        </div>

        <!-- 4. Optional Collapsible Advanced Menu & Reset -->
        <details class="admin-panel" style="cursor:pointer;">
          <summary style="font-weight:800;font-size:0.95rem;color:var(--bb-navy-deep);">
            🔧 Advanced: Top Utility Menu Links &amp; Template Reset (Optional)
          </summary>
          <div style="margin-top:16px;cursor:default;">
            <p class="text-muted" style="font-size:0.82rem;margin:0 0 12px;">
              Note: Main T-Shirt categories &amp; dropdowns update automatically from <a href="#catalog" style="font-weight:700;text-decoration:underline;">👕 T-Shirts &amp; Categories</a>. Below are only the small top-right page links (Home, About Us, Gallery, Contact, FAQ):
            </p>
            <div id="s-util-links-wrap">
              ${nav.utilityLinks
                .map(
                  (link, idx) => `
                  <div data-util-idx="${idx}" style="display:flex;gap:8px;margin-bottom:8px;">
                    <input class="ts-input" style="flex:1;" data-uf="label" value="${escapeHtml(link.label || "")}" placeholder="Link Name" />
                    <input class="ts-input font-mono" style="flex:1;" data-uf="href" value="${escapeHtml(link.href || "/")}" placeholder="/about" />
                  </div>`
                )
                .join("")}
            </div>

            <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border-subtle);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
              <div style="font-size:0.82rem;color:var(--text-muted);">
                <strong>Factory Reset:</strong> Restore all products &amp; pages back to original default template (<code>data/cms.json</code>).
              </div>
              <button type="button" id="s-reset-db-btn" class="btn btn-danger btn-sm">Reset to Default Template</button>
            </div>
          </div>
        </details>

        <div style="display:flex;justify-content:flex-end;margin-top:18px;">
          <button type="submit" class="btn btn-primary btn-lg">Save Store Info &amp; Update All Pages</button>
        </div>
      </form>
    `;

    ctx.bindMediaPickerButtons(container);

    container.querySelector("#s-reset-db-btn")?.addEventListener("click", () => {
      ctx.handleSeedFirestore?.();
    });

    container.querySelector("#admin-settings-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const v = (id) => container.querySelector(`#${id}`)?.value?.trim() || "";

      const oldBrand = s.brandName || "Thread & Stitch";
      const nextBrand = v("s-brandName") || oldBrand;
      const nextPhone = v("s-phone");
      const nextWhatsappInput = v("s-whatsapp") || nextPhone;
      const derivedWa = deriveWhatsAppFields(nextWhatsappInput);

      s.brandName = nextBrand;
      s.tagline = v("s-tagline");
      s.logoImageUrl = v("s-logoImageUrl");
      s.logoAlt = `${nextBrand} logo`;
      s.faviconUrl = v("s-faviconUrl");

      s.phone = nextPhone;
      if (derivedWa) {
        s.whatsapp = derivedWa.whatsapp;
        s.whatsappRaw = derivedWa.whatsappRaw;
        s.whatsappInternational = derivedWa.whatsappInternational;
        s.whatsappUrl = derivedWa.whatsappUrl;
      } else {
        s.whatsapp = nextWhatsappInput;
      }

      s.email = v("s-email");
      s.openingHours = v("s-openingHours");
      s.address = v("s-address");
      s.socialLinks = {
        ...s.socialLinks,
        facebook: v("s-facebook"),
        instagram: v("s-instagram"),
        whatsapp: s.whatsappUrl || s.socialLinks.whatsapp || ""
      };

      s.announcementBar = {
        ...s.announcementBar,
        primary: v("s-annPrimary"),
        mobileCompact: s.address ? s.address.split(",")[0].trim() + " | Islandwide Delivery" : s.announcementBar.mobileCompact
      };

      s.headerCtaText = v("s-headerCtaText") || "Get a Quote";
      s.headerCtaHref = s.headerCtaHref || "/custom-orders";

      s.shipping = {
        ...s.shipping,
        freeThresholdLkr: Number(container.querySelector("#s-freeThreshold")?.value || 7500),
        colomboFeeLkr: Number(container.querySelector("#s-colomboFee")?.value || 350),
        outstationFeeLkr: Number(container.querySelector("#s-outstationFee")?.value || 550)
      };

      s.footerDescription = v("s-footerDesc");
      s.copyrightText = `Copyright ${new Date().getFullYear()} ${nextBrand}. All rights reserved.`;

      // Sync navigation CTA + mobile WhatsApp CTA + utility links
      nav.ctaButton = { label: s.headerCtaText, href: s.headerCtaHref };
      if (s.whatsappUrl) {
        nav.mobileQuickCta = { label: `WhatsApp ${s.whatsapp}`, href: s.whatsappUrl };
      }
      container.querySelectorAll("[data-util-idx]").forEach((row) => {
        const idx = Number(row.getAttribute("data-util-idx"));
        if (!nav.utilityLinks[idx]) return;
        nav.utilityLinks[idx].label = row.querySelector("[data-uf='label']")?.value?.trim() || makeId("link");
        nav.utilityLinks[idx].href = row.querySelector("[data-uf='href']")?.value?.trim() || "/";
      });

      try {
        await ctx.saveSection(
          "site",
          { siteSettings: s, navigation: nav },
          "Store info saved & auto-updated across all pages!"
        );

        // Also keep Home Welcome brand highlight & 24/7 Phone trust pillar synced if home doc exists
        const homeSections = structuredClone(ctx.cms?.homeSections || {});
        let homeTouched = false;
        if (homeSections.welcomeAbout) {
          if (!homeSections.welcomeAbout.brandHighlight || homeSections.welcomeAbout.brandHighlight === oldBrand) {
            homeSections.welcomeAbout.brandHighlight = nextBrand;
            homeTouched = true;
          }
        }
        if (Array.isArray(homeSections.trustPillars?.items) && s.phone) {
          homeSections.trustPillars.items.forEach((item) => {
            if (item && String(item.icon || "").toLowerCase() === "phone") {
              item.description = s.phone;
              homeTouched = true;
            }
          });
        }
        if (homeTouched) {
          await ctx.saveSection(
            "home",
            {
              heroSlides: ctx.cms?.heroSlides || [],
              mobilePromoCards: ctx.cms?.mobilePromoCards || [],
              homeSections
            },
            "All pages synced with your new contact info!"
          );
        }
        render();
      } catch (err) {
        ctx.showToast(err?.message || "Failed to save store settings.", "error");
      }
    });
  }

  render();
}
