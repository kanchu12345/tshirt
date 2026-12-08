"use client";

import React, { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import type { CmsPagesContent } from "@/lib/cms-types";
import { useStore } from "@/context/StoreContext";
import { MediaPickerField } from "@/components/admin/MediaPickerModal";

interface AdminPagesClientProps {
  initialPages: CmsPagesContent;
}

export function AdminPagesClient({ initialPages }: AdminPagesClientProps) {
  const { showToast } = useStore();
  const [pages, setPages] = useState<CmsPagesContent>(initialPages);
  const [tab, setTab] = useState<"customOrders" | "about" | "contact" | "gallery" | "faq" | "sizeGuide">(
    "customOrders"
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/cms/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pages }),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        setPages(json.data.pages);
        showToast("Pages & Print Services saved!");
      } else {
        showToast(json?.error?.message || "Failed to save pages.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-wrap gap-2">
        {[
          { id: "customOrders", label: "Custom Orders & Print Tiers" },
          { id: "about", label: "About Page" },
          { id: "contact", label: "Contact Page" },
          { id: "gallery", label: "Portfolio Gallery" },
          { id: "faq", label: "FAQ Page" },
          { id: "sizeGuide", label: "Size Guide" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`min-h-[40px] rounded-sm px-4 text-xs font-bold uppercase tracking-wider ${
              tab === item.id ? "bg-cobalt text-white" : "bg-white text-navy-deep"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* CUSTOM ORDERS & GET A QUOTE */}
      {tab === "customOrders" && (
        <section className="space-y-6 rounded-md border border-border-subtle bg-white p-6 shadow-card">
          <h2 className="font-display text-lg font-bold text-navy-deep">
            Custom Orders & Get a Quote Pages
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              type="text"
              value={pages.customOrders.heading}
              onChange={(e) =>
                setPages({
                  ...pages,
                  customOrders: { ...pages.customOrders, heading: e.target.value },
                })
              }
              placeholder="Custom Orders Heading"
              className="min-h-[40px] rounded-sm border border-border-subtle px-3 text-sm font-bold"
            />
            <input
              type="text"
              value={pages.getAQuote.heading}
              onChange={(e) =>
                setPages({
                  ...pages,
                  getAQuote: { ...pages.getAQuote, heading: e.target.value },
                })
              }
              placeholder="/get-a-quote Heading"
              className="min-h-[40px] rounded-sm border border-border-subtle px-3 text-sm font-bold"
            />
            <textarea
              rows={2}
              value={pages.customOrders.introCopy}
              onChange={(e) =>
                setPages({
                  ...pages,
                  customOrders: { ...pages.customOrders, introCopy: e.target.value },
                })
              }
              className="rounded-sm border border-border-subtle p-2.5 text-sm sm:col-span-2"
            />
            <div className="sm:col-span-2">
              <MediaPickerField
                label="Custom Orders & Quote Banner Image"
                value={pages.customOrders.bannerImageUrl}
                onChange={(url) =>
                  setPages({
                    ...pages,
                    customOrders: { ...pages.customOrders, bannerImageUrl: url },
                    getAQuote: { ...pages.getAQuote, bannerImageUrl: url },
                  })
                }
              />
            </div>
          </div>

          <div className="border-t border-border-subtle pt-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-navy-deep">
                Print Methods Summary Cards
              </h3>
              <button
                type="button"
                onClick={() =>
                  setPages({
                    ...pages,
                    customOrders: {
                      ...pages.customOrders,
                      printMethodsSummary: [
                        ...pages.customOrders.printMethodsSummary,
                        {
                          id: `method-${Date.now()}`,
                          name: "New Print Method",
                          bestFor: "Describe best use case",
                          moq: "20 pcs",
                          note: "Short technical note",
                        },
                      ],
                    },
                  })
                }
                className="btn-outline-navy min-h-[36px] px-3 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Print Method</span>
              </button>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
              {pages.customOrders.printMethodsSummary.map((m, idx) => (
                <div key={m.id} className="space-y-2.5 rounded-md border bg-ice/40 p-4">
                  <div className="flex justify-between gap-2">
                    <input
                      type="text"
                      value={m.name}
                      onChange={(e) => {
                        const list = [...pages.customOrders.printMethodsSummary];
                        list[idx] = { ...m, name: e.target.value };
                        setPages({
                          ...pages,
                          customOrders: { ...pages.customOrders, printMethodsSummary: list },
                        });
                      }}
                      className="min-h-[36px] flex-1 rounded-sm border bg-white px-2.5 text-sm font-bold"
                    />
                    <input
                      type="text"
                      value={m.moq}
                      onChange={(e) => {
                        const list = [...pages.customOrders.printMethodsSummary];
                        list[idx] = { ...m, moq: e.target.value };
                        setPages({
                          ...pages,
                          customOrders: { ...pages.customOrders, printMethodsSummary: list },
                        });
                      }}
                      className="min-h-[36px] w-24 rounded-sm border bg-white px-2.5 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setPages({
                          ...pages,
                          customOrders: {
                            ...pages.customOrders,
                            printMethodsSummary: pages.customOrders.printMethodsSummary.filter(
                              (_, i) => i !== idx
                            ),
                          },
                        })
                      }
                      className="text-status-error"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={m.bestFor}
                    onChange={(e) => {
                      const list = [...pages.customOrders.printMethodsSummary];
                      list[idx] = { ...m, bestFor: e.target.value };
                      setPages({
                        ...pages,
                        customOrders: { ...pages.customOrders, printMethodsSummary: list },
                      });
                    }}
                    className="min-h-[36px] w-full rounded-sm border bg-white px-2.5 text-xs"
                  />
                  <MediaPickerField
                    label="Method Sample Image (Optional)"
                    value={m.sampleImageUrl || ""}
                    onChange={(url) => {
                      const list = [...pages.customOrders.printMethodsSummary];
                      list[idx] = { ...m, sampleImageUrl: url };
                      setPages({
                        ...pages,
                        customOrders: { ...pages.customOrders, printMethodsSummary: list },
                      });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ABOUT PAGE */}
      {tab === "about" && (
        <section className="space-y-4 rounded-md border border-border-subtle bg-white p-6 shadow-card">
          <h2 className="font-display text-lg font-bold text-navy-deep">About Us Page</h2>
          <input
            type="text"
            value={pages.about.heading}
            onChange={(e) =>
              setPages({ ...pages, about: { ...pages.about, heading: e.target.value } })
            }
            className="min-h-[40px] w-full rounded-sm border px-3 text-sm font-bold"
          />
          <textarea
            rows={2}
            value={pages.about.subtitle}
            onChange={(e) =>
              setPages({ ...pages, about: { ...pages.about, subtitle: e.target.value } })
            }
            className="w-full rounded-sm border p-2.5 text-sm"
          />
          <MediaPickerField
            label="About Banner Image"
            value={pages.about.bannerImageUrl}
            onChange={(url) =>
              setPages({ ...pages, about: { ...pages.about, bannerImageUrl: url } })
            }
            altValue={pages.about.bannerImageAlt}
            onAltChange={(alt) =>
              setPages({ ...pages, about: { ...pages.about, bannerImageAlt: alt } })
            }
          />
          <input
            type="text"
            value={pages.about.introTitle}
            onChange={(e) =>
              setPages({ ...pages, about: { ...pages.about, introTitle: e.target.value } })
            }
            className="min-h-[40px] w-full rounded-sm border px-3 text-sm font-bold"
          />
          <textarea
            rows={5}
            value={(pages.about.introParagraphs || []).join("\n\n")}
            onChange={(e) =>
              setPages({
                ...pages,
                about: {
                  ...pages.about,
                  introParagraphs: e.target.value
                    .split(/\n{2,}/)
                    .map((s) => s.trim())
                    .filter(Boolean),
                },
              })
            }
            placeholder="Separate paragraphs with a blank line"
            className="w-full rounded-sm border p-3 text-sm"
          />
        </section>
      )}

      {/* CONTACT PAGE */}
      {tab === "contact" && (
        <section className="space-y-4 rounded-md border border-border-subtle bg-white p-6 shadow-card">
          <h2 className="font-display text-lg font-bold text-navy-deep">Contact Page</h2>
          <input
            type="text"
            value={pages.contact.heading}
            onChange={(e) =>
              setPages({ ...pages, contact: { ...pages.contact, heading: e.target.value } })
            }
            className="min-h-[40px] w-full rounded-sm border px-3 text-sm font-bold"
          />
          <textarea
            rows={2}
            value={pages.contact.subtitle}
            onChange={(e) =>
              setPages({ ...pages, contact: { ...pages.contact, subtitle: e.target.value } })
            }
            className="w-full rounded-sm border p-2.5 text-sm"
          />
          <MediaPickerField
            label="Contact Banner Image"
            value={pages.contact.bannerImageUrl}
            onChange={(url) =>
              setPages({ ...pages, contact: { ...pages.contact, bannerImageUrl: url } })
            }
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              type="text"
              value={pages.contact.mapEmbedQuery}
              onChange={(e) =>
                setPages({
                  ...pages,
                  contact: { ...pages.contact, mapEmbedQuery: e.target.value },
                })
              }
              placeholder="Google Maps Query"
              className="min-h-[40px] rounded-sm border px-3 text-sm"
            />
            <input
              type="url"
              value={pages.contact.mapDirectionsUrl}
              onChange={(e) =>
                setPages({
                  ...pages,
                  contact: { ...pages.contact, mapDirectionsUrl: e.target.value },
                })
              }
              placeholder="Google Maps Directions URL"
              className="min-h-[40px] rounded-sm border px-3 text-sm"
            />
          </div>
        </section>
      )}

      {/* GALLERY PAGE */}
      {tab === "gallery" && (
        <section className="space-y-5 rounded-md border border-border-subtle bg-white p-6 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-navy-deep">
              Portfolio Gallery Items ({pages.gallery.items.length})
            </h2>
            <button
              type="button"
              onClick={() =>
                setPages({
                  ...pages,
                  gallery: {
                    ...pages.gallery,
                    items: [
                      {
                        id: `gal-${Date.now()}`,
                        title: "New Production Batch",
                        category: "T-Shirts",
                        printMethod: "Screen Printing",
                        clientType: "Corporate Client",
                        imageUrl: "",
                        alt: "Portfolio item",
                      },
                      ...pages.gallery.items,
                    ],
                  },
                })
              }
              className="btn-primary min-h-[38px] px-3 text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Gallery Item</span>
            </button>
          </div>

          <MediaPickerField
            label="Gallery Page Banner Image"
            value={pages.gallery.bannerImageUrl}
            onChange={(url) =>
              setPages({ ...pages, gallery: { ...pages.gallery, bannerImageUrl: url } })
            }
          />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {pages.gallery.items.map((item, idx) => (
              <div key={item.id} className="space-y-3 rounded-md border bg-ice/40 p-4">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => {
                      const items = [...pages.gallery.items];
                      items[idx] = { ...item, title: e.target.value };
                      setPages({ ...pages, gallery: { ...pages.gallery, items } });
                    }}
                    className="min-h-[36px] flex-1 rounded-sm border bg-white px-2.5 text-sm font-bold"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setPages({
                        ...pages,
                        gallery: {
                          ...pages.gallery,
                          items: pages.gallery.items.filter((_, i) => i !== idx),
                        },
                      })
                    }
                    className="text-status-error"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={item.category}
                    onChange={(e) => {
                      const items = [...pages.gallery.items];
                      items[idx] = { ...item, category: e.target.value };
                      setPages({ ...pages, gallery: { ...pages.gallery, items } });
                    }}
                    placeholder="Category"
                    className="min-h-[34px] rounded-sm border bg-white px-2 text-xs"
                  />
                  <input
                    type="text"
                    value={item.printMethod}
                    onChange={(e) => {
                      const items = [...pages.gallery.items];
                      items[idx] = { ...item, printMethod: e.target.value };
                      setPages({ ...pages, gallery: { ...pages.gallery, items } });
                    }}
                    placeholder="Method"
                    className="min-h-[34px] rounded-sm border bg-white px-2 text-xs"
                  />
                  <input
                    type="text"
                    value={item.clientType}
                    onChange={(e) => {
                      const items = [...pages.gallery.items];
                      items[idx] = { ...item, clientType: e.target.value };
                      setPages({ ...pages, gallery: { ...pages.gallery, items } });
                    }}
                    placeholder="Client"
                    className="min-h-[34px] rounded-sm border bg-white px-2 text-xs"
                  />
                </div>
                <MediaPickerField
                  label="Portfolio Photo"
                  value={item.imageUrl}
                  onChange={(url) => {
                    const items = [...pages.gallery.items];
                    items[idx] = { ...item, imageUrl: url };
                    setPages({ ...pages, gallery: { ...pages.gallery, items } });
                  }}
                  altValue={item.alt}
                  onAltChange={(alt) => {
                    const items = [...pages.gallery.items];
                    items[idx] = { ...item, alt };
                    setPages({ ...pages, gallery: { ...pages.gallery, items } });
                  }}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FAQ PAGE */}
      {tab === "faq" && (
        <section className="space-y-4 rounded-md border border-border-subtle bg-white p-6 shadow-card">
          <h2 className="font-display text-lg font-bold text-navy-deep">FAQ Page Header</h2>
          <input
            type="text"
            value={pages.faq.heading}
            onChange={(e) =>
              setPages({ ...pages, faq: { ...pages.faq, heading: e.target.value } })
            }
            className="min-h-[40px] w-full rounded-sm border px-3 text-sm font-bold"
          />
          <textarea
            rows={2}
            value={pages.faq.subtitle}
            onChange={(e) =>
              setPages({ ...pages, faq: { ...pages.faq, subtitle: e.target.value } })
            }
            className="w-full rounded-sm border p-2.5 text-sm"
          />
          <MediaPickerField
            label="FAQ Banner Image"
            value={pages.faq.bannerImageUrl}
            onChange={(url) =>
              setPages({ ...pages, faq: { ...pages.faq, bannerImageUrl: url } })
            }
          />
        </section>
      )}

      {/* SIZE GUIDE */}
      {tab === "sizeGuide" && pages.sizeGuide && (
        <section className="space-y-4 rounded-md border border-border-subtle bg-white p-6 shadow-card">
          <h2 className="font-display text-lg font-bold text-navy-deep">Size Guide Settings</h2>
          <input
            type="text"
            value={pages.sizeGuide.heading}
            onChange={(e) =>
              setPages({
                ...pages,
                sizeGuide: { ...pages.sizeGuide!, heading: e.target.value },
              })
            }
            className="min-h-[40px] w-full rounded-sm border px-3 text-sm font-bold"
          />
          <textarea
            rows={2}
            value={pages.sizeGuide.flatLayTip}
            onChange={(e) =>
              setPages({
                ...pages,
                sizeGuide: { ...pages.sizeGuide!, flatLayTip: e.target.value },
              })
            }
            className="w-full rounded-sm border p-2.5 text-sm"
          />
          <textarea
            rows={2}
            value={pages.sizeGuide.exchangeReassurance}
            onChange={(e) =>
              setPages({
                ...pages,
                sizeGuide: { ...pages.sizeGuide!, exchangeReassurance: e.target.value },
              })
            }
            className="w-full rounded-sm border p-2.5 text-sm"
          />
        </section>
      )}

      <div className="fixed bottom-4 right-4 z-30">
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="btn-primary min-h-[48px] px-6 shadow-floating"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>{saving ? "Saving..." : "Save Pages"}</span>
        </button>
      </div>
    </div>
  );
}
