"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import type { CmsHeroSlide, CmsHomeSections, CmsMobilePromoCard } from "@/lib/cms-types";
import { useStore } from "@/context/StoreContext";
import { MediaPickerField } from "@/components/admin/MediaPickerModal";

interface AdminHomeClientProps {
  initialHeroSlides: CmsHeroSlide[];
  initialMobileCards: CmsMobilePromoCard[];
  initialHomeSections: CmsHomeSections;
}

export function AdminHomeClient({
  initialHeroSlides,
  initialMobileCards,
  initialHomeSections,
}: AdminHomeClientProps) {
  const { showToast } = useStore();
  const [heroSlides, setHeroSlides] = useState<CmsHeroSlide[]>(initialHeroSlides);
  const [mobileCards, setMobileCards] = useState<CmsMobilePromoCard[]>(initialMobileCards);
  const [sections, setSections] = useState<CmsHomeSections>(initialHomeSections);
  const [saving, setSaving] = useState(false);

  const moveItem = <T,>(arr: T[], idx: number, dir: -1 | 1): T[] => {
    const next = [...arr];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return arr;
    [next[idx], next[target]] = [next[target], next[idx]];
    return next;
  };

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const [heroRes, secRes] = await Promise.all([
        fetch("/api/cms/hero", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            heroSlides: heroSlides.map((s, i) => ({ ...s, displayOrder: i + 1 })),
            mobilePromoCards: mobileCards.map((c, i) => ({ ...c, displayOrder: i + 1 })),
          }),
        }),
        fetch("/api/cms/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ homeSections: sections }),
        }),
      ]);

      const heroJson = await heroRes.json();
      const secJson = await secRes.json();

      if (heroRes.ok && heroJson.ok && secRes.ok && secJson.ok) {
        setHeroSlides(heroJson.data.heroSlides);
        setMobileCards(heroJson.data.mobilePromoCards);
        setSections(secJson.data.homeSections);
        showToast("Homepage layout & banners saved!");
      } else {
        showToast("Failed to save homepage changes.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* 1. Desktop Hero Slides */}
      <section className="rounded-md border border-border-subtle bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-navy-deep">
              1. Desktop Hero Carousel Slides
            </h2>
            <p className="text-xs text-text-secondary">
              Displayed on desktop viewports (&gt;=1024px).
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setHeroSlides([
                ...heroSlides,
                {
                  id: `hero-${Date.now()}`,
                  eyebrow: "New Collection",
                  title: "New Custom Apparel Highlight",
                  subtitle: "Describe your product line or manufacturing service.",
                  ctaLabel: "Explore Now",
                  ctaHref: "/shop",
                  secondaryCtaLabel: "Get a Quote",
                  secondaryCtaHref: "/get-a-quote",
                  imageUrl: "",
                  imageAlt: "Thread & Stitch hero banner",
                  isVisible: true,
                },
              ])
            }
            className="btn-outline-navy min-h-[38px] px-3 text-xs"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Slide</span>
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {heroSlides.map((slide, idx) => (
            <div key={slide.id} className="rounded-md border border-border-subtle bg-ice/40 p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold uppercase text-cobalt">
                  Slide #{idx + 1}
                </span>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={slide.isVisible !== false}
                      onChange={(e) => {
                        const next = [...heroSlides];
                        next[idx] = { ...slide, isVisible: e.target.checked };
                        setHeroSlides(next);
                      }}
                    />
                    Visible
                  </label>
                  <button
                    type="button"
                    onClick={() => setHeroSlides(moveItem(heroSlides, idx, -1))}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border-subtle bg-white"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroSlides(moveItem(heroSlides, idx, 1))}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border-subtle bg-white"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroSlides(heroSlides.filter((_, i) => i !== idx))}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-status-error hover:bg-white"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={slide.eyebrow}
                  onChange={(e) => {
                    const next = [...heroSlides];
                    next[idx] = { ...slide, eyebrow: e.target.value };
                    setHeroSlides(next);
                  }}
                  placeholder="Eyebrow"
                  className="min-h-[38px] rounded-sm border border-border-subtle bg-white px-3 text-sm"
                />
                <input
                  type="text"
                  value={slide.title}
                  onChange={(e) => {
                    const next = [...heroSlides];
                    next[idx] = { ...slide, title: e.target.value };
                    setHeroSlides(next);
                  }}
                  placeholder="Headline"
                  className="min-h-[38px] rounded-sm border border-border-subtle bg-white px-3 text-sm font-bold"
                />
                <textarea
                  rows={2}
                  value={slide.subtitle}
                  onChange={(e) => {
                    const next = [...heroSlides];
                    next[idx] = { ...slide, subtitle: e.target.value };
                    setHeroSlides(next);
                  }}
                  placeholder="Subtitle"
                  className="rounded-sm border border-border-subtle bg-white p-2.5 text-sm sm:col-span-2"
                />
                <input
                  type="text"
                  value={slide.ctaLabel}
                  onChange={(e) => {
                    const next = [...heroSlides];
                    next[idx] = { ...slide, ctaLabel: e.target.value };
                    setHeroSlides(next);
                  }}
                  placeholder="Primary CTA Label"
                  className="min-h-[38px] rounded-sm border border-border-subtle bg-white px-3 text-sm"
                />
                <input
                  type="text"
                  value={slide.ctaHref}
                  onChange={(e) => {
                    const next = [...heroSlides];
                    next[idx] = { ...slide, ctaHref: e.target.value };
                    setHeroSlides(next);
                  }}
                  placeholder="Primary CTA URL"
                  className="min-h-[38px] rounded-sm border border-border-subtle bg-white px-3 font-mono text-xs"
                />
                <input
                  type="text"
                  value={slide.secondaryCtaLabel || ""}
                  onChange={(e) => {
                    const next = [...heroSlides];
                    next[idx] = { ...slide, secondaryCtaLabel: e.target.value };
                    setHeroSlides(next);
                  }}
                  placeholder="Secondary CTA Label"
                  className="min-h-[38px] rounded-sm border border-border-subtle bg-white px-3 text-sm"
                />
                <input
                  type="text"
                  value={slide.secondaryCtaHref || ""}
                  onChange={(e) => {
                    const next = [...heroSlides];
                    next[idx] = { ...slide, secondaryCtaHref: e.target.value };
                    setHeroSlides(next);
                  }}
                  placeholder="Secondary CTA URL"
                  className="min-h-[38px] rounded-sm border border-border-subtle bg-white px-3 font-mono text-xs"
                />
              </div>

              <div className="mt-3">
                <MediaPickerField
                  label="Slide Background Image"
                  value={slide.imageUrl}
                  onChange={(url) => {
                    const next = [...heroSlides];
                    next[idx] = { ...slide, imageUrl: url };
                    setHeroSlides(next);
                  }}
                  altValue={slide.imageAlt}
                  onAltChange={(alt) => {
                    const next = [...heroSlides];
                    next[idx] = { ...slide, imageAlt: alt };
                    setHeroSlides(next);
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Mobile Promo Cards */}
      <section className="rounded-md border border-border-subtle bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-navy-deep">
              2. Mobile Hero Promo Cards (&lt;1024px)
            </h2>
            <p className="text-xs text-text-secondary">
              Compact cards shown on mobile & tablet screens.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setMobileCards([
                ...mobileCards,
                {
                  id: `mobile-${Date.now()}`,
                  title: "New Promo Card",
                  subtitle: "Short tagline",
                  ctaLabel: "Explore",
                  ctaHref: "/shop",
                  imageUrl: "",
                  imageAlt: "Promo image",
                  isVisible: true,
                },
              ])
            }
            className="btn-outline-navy min-h-[38px] px-3 text-xs"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Card</span>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {mobileCards.map((card, idx) => (
            <div key={card.id} className="space-y-3 rounded-md border border-border-subtle bg-ice/40 p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-cobalt">Card #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => setMobileCards(mobileCards.filter((_, i) => i !== idx))}
                  className="text-status-error"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <input
                type="text"
                value={card.title}
                onChange={(e) => {
                  const next = [...mobileCards];
                  next[idx] = { ...card, title: e.target.value };
                  setMobileCards(next);
                }}
                placeholder="Title"
                className="min-h-[38px] w-full rounded-sm border border-border-subtle bg-white px-2.5 text-sm font-bold"
              />
              <input
                type="text"
                value={card.subtitle}
                onChange={(e) => {
                  const next = [...mobileCards];
                  next[idx] = { ...card, subtitle: e.target.value };
                  setMobileCards(next);
                }}
                placeholder="Subtitle"
                className="min-h-[38px] w-full rounded-sm border border-border-subtle bg-white px-2.5 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={card.ctaLabel}
                  onChange={(e) => {
                    const next = [...mobileCards];
                    next[idx] = { ...card, ctaLabel: e.target.value };
                    setMobileCards(next);
                  }}
                  placeholder="CTA"
                  className="min-h-[36px] rounded-sm border border-border-subtle bg-white px-2 text-xs"
                />
                <input
                  type="text"
                  value={card.ctaHref}
                  onChange={(e) => {
                    const next = [...mobileCards];
                    next[idx] = { ...card, ctaHref: e.target.value };
                    setMobileCards(next);
                  }}
                  placeholder="/shop/..."
                  className="min-h-[36px] rounded-sm border border-border-subtle bg-white px-2 font-mono text-xs"
                />
              </div>
              <MediaPickerField
                label="Card Image"
                value={card.imageUrl}
                onChange={(url) => {
                  const next = [...mobileCards];
                  next[idx] = { ...card, imageUrl: url };
                  setMobileCards(next);
                }}
              />
            </div>
          ))}
        </div>
      </section>

      {/* 3. Welcome / About Split */}
      <section className="rounded-md border border-border-subtle bg-white p-6 shadow-card">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-navy-deep">
            3. Welcome / Company Intro Split
          </h2>
          <label className="inline-flex items-center gap-2 text-xs font-bold">
            <input
              type="checkbox"
              checked={sections.welcomeAbout.isVisible !== false}
              onChange={(e) =>
                setSections({
                  ...sections,
                  welcomeAbout: { ...sections.welcomeAbout, isVisible: e.target.checked },
                })
              }
            />
            Show Section
          </label>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input
            type="text"
            value={sections.welcomeAbout.eyebrow}
            onChange={(e) =>
              setSections({
                ...sections,
                welcomeAbout: { ...sections.welcomeAbout, eyebrow: e.target.value },
              })
            }
            placeholder="Eyebrow"
            className="min-h-[40px] rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
          />
          <input
            type="text"
            value={sections.welcomeAbout.heading}
            onChange={(e) =>
              setSections({
                ...sections,
                welcomeAbout: { ...sections.welcomeAbout, heading: e.target.value },
              })
            }
            placeholder="Heading"
            className="min-h-[40px] rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm font-bold"
          />
          <input
            type="text"
            value={sections.welcomeAbout.subheading}
            onChange={(e) =>
              setSections({
                ...sections,
                welcomeAbout: { ...sections.welcomeAbout, subheading: e.target.value },
              })
            }
            placeholder="Subheading"
            className="min-h-[40px] rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm sm:col-span-2"
          />
          <textarea
            rows={3}
            value={sections.welcomeAbout.body}
            onChange={(e) =>
              setSections({
                ...sections,
                welcomeAbout: { ...sections.welcomeAbout, body: e.target.value },
              })
            }
            className="rounded-sm border border-border-subtle bg-ice/40 p-3 text-sm sm:col-span-2"
          />
          <input
            type="text"
            value={sections.welcomeAbout.ctaLabel}
            onChange={(e) =>
              setSections({
                ...sections,
                welcomeAbout: { ...sections.welcomeAbout, ctaLabel: e.target.value },
              })
            }
            placeholder="CTA Label"
            className="min-h-[40px] rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
          />
          <input
            type="text"
            value={sections.welcomeAbout.ctaHref}
            onChange={(e) =>
              setSections({
                ...sections,
                welcomeAbout: { ...sections.welcomeAbout, ctaHref: e.target.value },
              })
            }
            placeholder="CTA Href"
            className="min-h-[40px] rounded-sm border border-border-subtle bg-ice/40 px-3 font-mono text-xs"
          />
          <MediaPickerField
            label="Primary Workshop Image"
            value={sections.welcomeAbout.primaryImageUrl}
            onChange={(url) =>
              setSections({
                ...sections,
                welcomeAbout: { ...sections.welcomeAbout, primaryImageUrl: url },
              })
            }
            altValue={sections.welcomeAbout.primaryImageAlt}
            onAltChange={(alt) =>
              setSections({
                ...sections,
                welcomeAbout: { ...sections.welcomeAbout, primaryImageAlt: alt },
              })
            }
          />
          <MediaPickerField
            label="Secondary Inset Image"
            value={sections.welcomeAbout.secondaryImageUrl}
            onChange={(url) =>
              setSections({
                ...sections,
                welcomeAbout: { ...sections.welcomeAbout, secondaryImageUrl: url },
              })
            }
            altValue={sections.welcomeAbout.secondaryImageAlt}
            onAltChange={(alt) =>
              setSections({
                ...sections,
                welcomeAbout: { ...sections.welcomeAbout, secondaryImageAlt: alt },
              })
            }
          />
        </div>
      </section>

      {/* 4. Trust Pillars */}
      <section className="rounded-md border border-border-subtle bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-navy-deep">
          4. Trust Pillars (3 Cards)
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input
            type="text"
            value={sections.trustPillars.eyebrow}
            onChange={(e) =>
              setSections({
                ...sections,
                trustPillars: { ...sections.trustPillars, eyebrow: e.target.value },
              })
            }
            className="min-h-[40px] rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
          />
          <input
            type="text"
            value={sections.trustPillars.heading}
            onChange={(e) =>
              setSections({
                ...sections,
                trustPillars: { ...sections.trustPillars, heading: e.target.value },
              })
            }
            className="min-h-[40px] rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm font-bold"
          />
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {sections.trustPillars.items.map((item, idx) => (
            <div key={item.id} className="space-y-2 rounded-sm border border-border-subtle bg-ice/40 p-3.5">
              <select
                value={item.icon}
                onChange={(e) => {
                  const items = [...sections.trustPillars.items];
                  items[idx] = { ...item, icon: e.target.value };
                  setSections({
                    ...sections,
                    trustPillars: { ...sections.trustPillars, items },
                  });
                }}
                className="min-h-[36px] w-full rounded-sm border border-border-subtle bg-white px-2 text-xs font-bold"
              >
                <option value="truck">Icon: Truck (Delivery)</option>
                <option value="award">Icon: Award (Quality)</option>
                <option value="phone">Icon: Phone (Support)</option>
                <option value="shield">Icon: Shield</option>
                <option value="sparkles">Icon: Sparkles</option>
              </select>
              <input
                type="text"
                value={item.title}
                onChange={(e) => {
                  const items = [...sections.trustPillars.items];
                  items[idx] = { ...item, title: e.target.value };
                  setSections({
                    ...sections,
                    trustPillars: { ...sections.trustPillars, items },
                  });
                }}
                className="min-h-[38px] w-full rounded-sm border border-border-subtle bg-white px-2.5 text-sm font-bold"
              />
              <textarea
                rows={3}
                value={item.description}
                onChange={(e) => {
                  const items = [...sections.trustPillars.items];
                  items[idx] = { ...item, description: e.target.value };
                  setSections({
                    ...sections,
                    trustPillars: { ...sections.trustPillars, items },
                  });
                }}
                className="w-full rounded-sm border border-border-subtle bg-white p-2 text-xs"
              />
            </div>
          ))}
        </div>
      </section>

      {/* 5. Mid-Page CTA Banner & Section Headings */}
      <section className="rounded-md border border-border-subtle bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-navy-deep">
          5. Mid-Page CTA Banner & Section Headings
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input
            type="text"
            value={sections.midPageCtaBanner.eyebrow}
            onChange={(e) =>
              setSections({
                ...sections,
                midPageCtaBanner: { ...sections.midPageCtaBanner, eyebrow: e.target.value },
              })
            }
            placeholder="Mid CTA Eyebrow"
            className="min-h-[40px] rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
          />
          <input
            type="text"
            value={sections.midPageCtaBanner.heading}
            onChange={(e) =>
              setSections({
                ...sections,
                midPageCtaBanner: { ...sections.midPageCtaBanner, heading: e.target.value },
              })
            }
            placeholder="Mid CTA Heading"
            className="min-h-[40px] rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm font-bold"
          />
          <textarea
            rows={2}
            value={sections.midPageCtaBanner.body}
            onChange={(e) =>
              setSections({
                ...sections,
                midPageCtaBanner: { ...sections.midPageCtaBanner, body: e.target.value },
              })
            }
            className="rounded-sm border border-border-subtle bg-ice/40 p-2.5 text-sm sm:col-span-2"
          />
          <div className="sm:col-span-2">
            <MediaPickerField
              label="Mid-Page CTA Background Image"
              value={sections.midPageCtaBanner.backgroundImageUrl}
              onChange={(url) =>
                setSections({
                  ...sections,
                  midPageCtaBanner: { ...sections.midPageCtaBanner, backgroundImageUrl: url },
                })
              }
            />
          </div>
          <input
            type="text"
            value={sections.featuredProducts.heading}
            onChange={(e) =>
              setSections({
                ...sections,
                featuredProducts: { ...sections.featuredProducts, heading: e.target.value },
              })
            }
            placeholder="Featured Products Heading"
            className="min-h-[40px] rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
          />
          <input
            type="text"
            value={sections.quoteBanner.heading}
            onChange={(e) =>
              setSections({
                ...sections,
                quoteBanner: { ...sections.quoteBanner, heading: e.target.value },
              })
            }
            placeholder="Quote Banner Heading"
            className="min-h-[40px] rounded-sm border border-border-subtle bg-ice/40 px-3 text-sm"
          />
        </div>
      </section>

      <div className="fixed bottom-4 right-4 z-30">
        <button
          type="button"
          disabled={saving}
          onClick={handleSaveAll}
          className="btn-primary min-h-[48px] px-6 shadow-floating"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>{saving ? "Saving..." : "Save Homepage Builder"}</span>
        </button>
      </div>
    </div>
  );
}
