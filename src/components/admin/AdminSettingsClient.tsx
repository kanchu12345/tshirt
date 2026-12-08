"use client";

import React, { useState } from "react";
import { Save } from "lucide-react";
import type { CmsSiteSettings } from "@/lib/cms-types";
import { useStore } from "@/context/StoreContext";
import { MediaPickerField } from "@/components/admin/MediaPickerModal";

interface AdminSettingsClientProps {
  initialSettings: CmsSiteSettings;
}

export function AdminSettingsClient({ initialSettings }: AdminSettingsClientProps) {
  const { showToast } = useStore();
  const [settings, setSettings] = useState<CmsSiteSettings>(initialSettings);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/cms/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteSettings: settings }),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        setSettings(json.data.siteSettings);
        showToast("Site settings saved & published!");
      } else {
        showToast(json?.error?.message || "Failed to save settings.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-20">
      {/* Identity & Logos */}
      <section className="rounded-md border border-border-subtle bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-navy-deep">
          1. Brand Identity & Logos
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase text-navy-deep">Brand Name</label>
            <input
              type="text"
              value={settings.brandName}
              onChange={(e) => setSettings({ ...settings, brandName: e.target.value })}
              className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-navy-deep">Tagline</label>
            <input
              type="text"
              value={settings.tagline}
              onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
              className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <MediaPickerField
            label="Brand Logo"
            value={settings.logoImageUrl}
            onChange={(url) => setSettings({ ...settings, logoImageUrl: url })}
            altValue={settings.logoAlt}
            onAltChange={(alt) => setSettings({ ...settings, logoAlt: alt })}
          />
          <MediaPickerField
            label="Favicon"
            value={settings.faviconUrl}
            onChange={(url) => setSettings({ ...settings, faviconUrl: url })}
          />
        </div>
      </section>

      {/* Announcements */}
      <section className="rounded-md border border-border-subtle bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-navy-deep">
          2. Top Announcement Ticker
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-navy-deep">
              Primary Desktop Announcement
            </label>
            <input
              type="text"
              value={settings.announcementBar.primary}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  announcementBar: { ...settings.announcementBar, primary: e.target.value },
                })
              }
              className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-navy-deep">
              Mobile Compact Ticker
            </label>
            <input
              type="text"
              value={settings.announcementBar.mobileCompact}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  announcementBar: {
                    ...settings.announcementBar,
                    mobileCompact: e.target.value,
                  },
                })
              }
              className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Contact & Location */}
      <section className="rounded-md border border-border-subtle bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-navy-deep">
          3. Contact, Workshop Location & Socials
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-xs font-bold uppercase text-navy-deep">Phone</label>
            <input
              type="text"
              value={settings.phone}
              onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-navy-deep">
              WhatsApp Display
            </label>
            <input
              type="text"
              value={settings.whatsapp}
              onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
              className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-navy-deep">
              WhatsApp International (947X...)
            </label>
            <input
              type="text"
              value={settings.whatsappInternational}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  whatsappInternational: e.target.value,
                  whatsappUrl: `https://wa.me/${e.target.value.replace(/[^\d]/g, "")}`,
                })
              }
              className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-navy-deep">Email</label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase text-navy-deep">Address</label>
            <input
              type="text"
              value={settings.address}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-navy-deep">City</label>
            <input
              type="text"
              value={settings.city}
              onChange={(e) => setSettings({ ...settings, city: e.target.value })}
              className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase text-navy-deep">
              Opening Hours
            </label>
            <input
              type="text"
              value={settings.openingHours}
              onChange={(e) => setSettings({ ...settings, openingHours: e.target.value })}
              className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-xs font-bold uppercase text-navy-deep">Pickup Note</label>
            <input
              type="text"
              value={settings.pickupNote}
              onChange={(e) => setSettings({ ...settings, pickupNote: e.target.value })}
              className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-navy-deep">Facebook URL</label>
            <input
              type="url"
              value={settings.socialLinks.facebook}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  socialLinks: { ...settings.socialLinks, facebook: e.target.value },
                })
              }
              className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-navy-deep">
              Instagram URL
            </label>
            <input
              type="url"
              value={settings.socialLinks.instagram}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  socialLinks: { ...settings.socialLinks, instagram: e.target.value },
                })
              }
              className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Shipping & Currency */}
      <section className="rounded-md border border-border-subtle bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-navy-deep">
          4. Currency & Islandwide Shipping (LKR)
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-bold uppercase text-navy-deep">
              Free Delivery Threshold (LKR)
            </label>
            <input
              type="number"
              value={settings.shipping.freeThresholdLkr}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  shipping: { ...settings.shipping, freeThresholdLkr: Number(e.target.value) || 0 },
                })
              }
              className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-navy-deep">
              Colombo Fee (LKR)
            </label>
            <input
              type="number"
              value={settings.shipping.colomboFeeLkr}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  shipping: { ...settings.shipping, colomboFeeLkr: Number(e.target.value) || 0 },
                })
              }
              className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-navy-deep">
              Outstation Fee (LKR)
            </label>
            <input
              type="number"
              value={settings.shipping.outstationFeeLkr}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  shipping: { ...settings.shipping, outstationFeeLkr: Number(e.target.value) || 0 },
                })
              }
              className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 font-mono text-sm"
            />
          </div>
        </div>
      </section>

      {/* Footer & SEO */}
      <section className="rounded-md border border-border-subtle bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-navy-deep">
          5. Footer Copy, Design Credit & Default SEO
        </h2>
        <div className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-navy-deep">
              Footer Brand Description
            </label>
            <textarea
              rows={3}
              value={settings.footerDescription}
              onChange={(e) => setSettings({ ...settings, footerDescription: e.target.value })}
              className="mt-1.5 w-full rounded-sm border border-border-subtle bg-ice/40 p-3 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold uppercase text-navy-deep">
                Copyright Text
              </label>
              <input
                type="text"
                value={settings.copyrightText}
                onChange={(e) => setSettings({ ...settings, copyrightText: e.target.value })}
                className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-navy-deep">
                Design Credit Text
              </label>
              <input
                type="text"
                value={settings.footerCreditText}
                onChange={(e) => setSettings({ ...settings, footerCreditText: e.target.value })}
                className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-navy-deep">
                Design Credit URL
              </label>
              <input
                type="url"
                value={settings.footerCreditUrl}
                onChange={(e) => setSettings({ ...settings, footerCreditUrl: e.target.value })}
                className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase text-navy-deep">
                Default SEO Title
              </label>
              <input
                type="text"
                value={settings.seoDefaults.title}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    seoDefaults: { ...settings.seoDefaults, title: e.target.value },
                  })
                }
                className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-navy-deep">
                Default SEO Description
              </label>
              <input
                type="text"
                value={settings.seoDefaults.description}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    seoDefaults: { ...settings.seoDefaults, description: e.target.value },
                  })
                }
                className="mt-1.5 min-h-[42px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
              />
            </div>
          </div>

          <MediaPickerField
            label="Default OpenGraph Social Image"
            value={settings.seoDefaults.ogImageUrl}
            onChange={(url) =>
              setSettings({
                ...settings,
                seoDefaults: { ...settings.seoDefaults, ogImageUrl: url },
              })
            }
          />
        </div>
      </section>

      {/* Sticky Save Bar */}
      <div className="fixed bottom-4 right-4 z-30">
        <button type="submit" disabled={saving} className="btn-primary min-h-[48px] px-6 shadow-floating">
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>{saving ? "Saving..." : "Save & Publish Settings"}</span>
        </button>
      </div>
    </form>
  );
}
