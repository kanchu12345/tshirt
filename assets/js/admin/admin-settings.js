/**
 * Thread & Stitch Admin — #settings Tab (100% Site Settings & Branding Editor)
 */

import { escapeHtml } from "../store.js";

export async function renderAdminSettings(container, ctx) {
  const s = structuredClone(ctx.cms?.siteSettings || {});
  s.socialLinks = s.socialLinks || {};
  s.announcementBar = s.announcementBar || {};
  s.shipping = s.shipping || {};
  s.seoDefaults = s.seoDefaults || {};

  container.innerHTML = `
    <form id="admin-settings-form">
      <div class="admin-panel">
        <div class="admin-panel__head">
          <h2>Brand Identity &amp; Logos</h2>
          <button type="submit" class="btn btn-primary btn-sm">Save All Settings</button>
        </div>
        <div class="admin-grid-2">
          <div class="ts-field">
            <label class="ts-label" for="s-brandName">Brand Name</label>
            <input class="ts-input" id="s-brandName" value="${escapeHtml(s.brandName || "")}" required />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="s-tagline">Tagline</label>
            <input class="ts-input" id="s-tagline" value="${escapeHtml(s.tagline || "")}" />
          </div>
          ${ctx.renderMediaPickerField({ id: "s-logoImageUrl", label: "Primary Logo Image", value: s.logoImageUrl || "" })}
          <div class="ts-field">
            <label class="ts-label" for="s-logoAlt">Logo Alt Text</label>
            <input class="ts-input" id="s-logoAlt" value="${escapeHtml(s.logoAlt || "")}" />
          </div>
          ${ctx.renderMediaPickerField({ id: "s-faviconUrl", label: "Favicon URL", value: s.faviconUrl || "" })}
          <div class="ts-field">
            <label class="ts-label" for="s-currencySymbol">Currency Symbol</label>
            <input class="ts-input font-mono" id="s-currencySymbol" value="${escapeHtml(s.currencySymbol || "Rs.")}" />
          </div>
        </div>
      </div>

      <div class="admin-panel">
        <div class="admin-panel__head"><h2>Contact, WhatsApp &amp; Homagama Workshop</h2></div>
        <div class="admin-grid-2">
          <div class="ts-field">
            <label class="ts-label" for="s-phone">Phone Display</label>
            <input class="ts-input font-mono" id="s-phone" value="${escapeHtml(s.phone || "")}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="s-whatsapp">WhatsApp Display</label>
            <input class="ts-input font-mono" id="s-whatsapp" value="${escapeHtml(s.whatsapp || "")}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="s-whatsappRaw">WhatsApp Local Digits</label>
            <input class="ts-input font-mono" id="s-whatsappRaw" value="${escapeHtml(s.whatsappRaw || "")}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="s-whatsappInternational">WhatsApp Intl (94...)</label>
            <input class="ts-input font-mono" id="s-whatsappInternational" value="${escapeHtml(s.whatsappInternational || "")}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="s-whatsappUrl">WhatsApp Direct Link</label>
            <input class="ts-input" id="s-whatsappUrl" value="${escapeHtml(s.whatsappUrl || "")}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="s-email">Contact Email</label>
            <input class="ts-input" id="s-email" type="email" value="${escapeHtml(s.email || "")}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="s-address">Workshop Address</label>
            <input class="ts-input" id="s-address" value="${escapeHtml(s.address || "")}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="s-city">City</label>
            <input class="ts-input" id="s-city" value="${escapeHtml(s.city || "")}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="s-openingHours">Opening Hours</label>
            <input class="ts-input" id="s-openingHours" value="${escapeHtml(s.openingHours || "")}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="s-pickupNote">Workshop Pickup Note</label>
            <input class="ts-input" id="s-pickupNote" value="${escapeHtml(s.pickupNote || "")}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="s-facebook">Facebook URL</label>
            <input class="ts-input" id="s-facebook" value="${escapeHtml(s.socialLinks.facebook || "")}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="s-instagram">Instagram URL</label>
            <input class="ts-input" id="s-instagram" value="${escapeHtml(s.socialLinks.instagram || "")}" />
          </div>
        </div>
      </div>

      <div class="admin-panel">
        <div class="admin-panel__head"><h2>Announcement Bar, Header CTA &amp; Shipping Fees</h2></div>
        <div class="admin-grid-2">
          <div class="ts-field">
            <label class="ts-label" for="s-annPrimary">Announcement Primary (Desktop)</label>
            <input class="ts-input" id="s-annPrimary" value="${escapeHtml(s.announcementBar.primary || "")}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="s-annSecondary">Announcement Secondary</label>
            <input class="ts-input" id="s-annSecondary" value="${escapeHtml(s.announcementBar.secondary || "")}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="s-annMobile">Announcement Mobile Compact</label>
            <input class="ts-input" id="s-annMobile" value="${escapeHtml(s.announcementBar.mobileCompact || "")}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="s-headerCtaText">Header CTA Label</label>
            <input class="ts-input" id="s-headerCtaText" value="${escapeHtml(s.headerCtaText || "")}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="s-headerCtaHref">Header CTA Href</label>
            <input class="ts-input" id="s-headerCtaHref" value="${escapeHtml(s.headerCtaHref || "/custom-orders")}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="s-freeThreshold">Free Colombo Shipping Threshold (LKR)</label>
            <input class="ts-input font-mono" type="number" id="s-freeThreshold" value="${escapeHtml(s.shipping.freeThresholdLkr ?? 7500)}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="s-colomboFee">Colombo Shipping Fee (LKR)</label>
            <input class="ts-input font-mono" type="number" id="s-colomboFee" value="${escapeHtml(s.shipping.colomboFeeLkr ?? 350)}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="s-outstationFee">Outstation Shipping Fee (LKR)</label>
            <input class="ts-input font-mono" type="number" id="s-outstationFee" value="${escapeHtml(s.shipping.outstationFeeLkr ?? 550)}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="s-colomboTimeline">Colombo Delivery Timeline</label>
            <input class="ts-input" id="s-colomboTimeline" value="${escapeHtml(s.shipping.colomboTimeline || "")}" />
          </div>
          <div class="ts-field">
            <label class="ts-label" for="s-outstationTimeline">Outstation Delivery Timeline</label>
            <input class="ts-input" id="s-outstationTimeline" value="${escapeHtml(s.shipping.outstationTimeline || "")}" />
          </div>
        </div>
      </div>

      <div class="admin-panel">
        <div class="admin-panel__head"><h2>Footer, Credits &amp; SEO Defaults</h2></div>
        <div class="ts-form-grid">
          <div class="ts-field">
            <label class="ts-label" for="s-footerDesc">Footer Description</label>
            <textarea class="ts-textarea" id="s-footerDesc">${escapeHtml(s.footerDescription || "")}</textarea>
          </div>
          <div class="admin-grid-3">
            <div class="ts-field">
              <label class="ts-label" for="s-copyright">Copyright Text</label>
              <input class="ts-input" id="s-copyright" value="${escapeHtml(s.copyrightText || "")}" />
            </div>
            <div class="ts-field">
              <label class="ts-label" for="s-creditText">Design Credit Text</label>
              <input class="ts-input" id="s-creditText" value="${escapeHtml(s.footerCreditText || "Design by Infinite Web Design")}" />
            </div>
            <div class="ts-field">
              <label class="ts-label" for="s-creditUrl">Design Credit URL</label>
              <input class="ts-input" id="s-creditUrl" value="${escapeHtml(s.footerCreditUrl || "https://infiniteweb.dev/")}" />
            </div>
          </div>
          <div class="admin-grid-2">
            <div class="ts-field">
              <label class="ts-label" for="s-seoTitle">Default SEO Title</label>
              <input class="ts-input" id="s-seoTitle" value="${escapeHtml(s.seoDefaults.title || "")}" />
            </div>
            ${ctx.renderMediaPickerField({ id: "s-ogImage", label: "Default Social / OG Image", value: s.seoDefaults.ogImageUrl || "" })}
          </div>
          <div class="ts-field">
            <label class="ts-label" for="s-seoDesc">Default SEO Description</label>
            <textarea class="ts-textarea" id="s-seoDesc">${escapeHtml(s.seoDefaults.description || "")}</textarea>
          </div>
        </div>
        <div style="margin-top:18px;display:flex;justify-content:flex-end;">
          <button type="submit" id="settings-save-btn" class="btn btn-primary btn-lg">Save Site Settings</button>
        </div>
      </div>
    </form>
  `;

  ctx.bindMediaPickerButtons(container);

  container.querySelector("#admin-settings-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const val = (id) => container.querySelector(`#${id}`)?.value?.trim() || "";
    const num = (id) => Number(container.querySelector(`#${id}`)?.value || 0);

    const updated = {
      ...s,
      brandName: val("s-brandName"),
      tagline: val("s-tagline"),
      logoImageUrl: val("s-logoImageUrl"),
      logoAlt: val("s-logoAlt"),
      faviconUrl: val("s-faviconUrl"),
      currencySymbol: val("s-currencySymbol") || "Rs.",
      phone: val("s-phone"),
      whatsapp: val("s-whatsapp"),
      whatsappRaw: val("s-whatsappRaw"),
      whatsappInternational: val("s-whatsappInternational"),
      whatsappUrl: val("s-whatsappUrl"),
      email: val("s-email"),
      address: val("s-address"),
      city: val("s-city"),
      openingHours: val("s-openingHours"),
      pickupNote: val("s-pickupNote"),
      socialLinks: {
        ...s.socialLinks,
        facebook: val("s-facebook"),
        instagram: val("s-instagram"),
        whatsapp: val("s-whatsappUrl")
      },
      announcementBar: {
        primary: val("s-annPrimary"),
        secondary: val("s-annSecondary"),
        mobileCompact: val("s-annMobile")
      },
      headerCtaText: val("s-headerCtaText"),
      headerCtaHref: val("s-headerCtaHref"),
      shipping: {
        ...s.shipping,
        freeThresholdLkr: num("s-freeThreshold"),
        colomboFeeLkr: num("s-colomboFee"),
        outstationFeeLkr: num("s-outstationFee"),
        colomboTimeline: val("s-colomboTimeline"),
        outstationTimeline: val("s-outstationTimeline")
      },
      footerDescription: val("s-footerDesc"),
      copyrightText: val("s-copyright"),
      footerCreditText: val("s-creditText"),
      footerCreditUrl: val("s-creditUrl"),
      seoDefaults: {
        ...s.seoDefaults,
        title: val("s-seoTitle"),
        description: val("s-seoDesc"),
        ogImageUrl: val("s-ogImage")
      }
    };

    try {
      await ctx.saveSection("siteSettings", updated, "Site settings saved & published!");
    } catch (err) {
      ctx.showToast(err?.message || "Failed to save settings.", "error");
    }
  });
}
