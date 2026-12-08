"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import type { CmsNavigation } from "@/lib/cms-types";
import { useStore } from "@/context/StoreContext";

interface AdminNavigationClientProps {
  initialNavigation: CmsNavigation;
}

export function AdminNavigationClient({ initialNavigation }: AdminNavigationClientProps) {
  const { showToast } = useStore();
  const [nav, setNav] = useState<CmsNavigation>(initialNavigation);
  const [saving, setSaving] = useState(false);

  const moveItem = <T,>(arr: T[], idx: number, dir: -1 | 1): T[] => {
    const next = [...arr];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return arr;
    [next[idx], next[target]] = [next[target], next[idx]];
    return next;
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/cms/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ navigation: nav }),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        setNav(json.data.navigation);
        showToast("Navigation & Footer updated!");
      } else {
        showToast(json?.error?.message || "Failed to save navigation.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Tier 1 Utility Links */}
      <section className="rounded-md border border-border-subtle bg-white p-6 shadow-card">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-bold text-navy-deep">
            Tier 1: Top Utility Bar Links
          </h2>
          <button
            type="button"
            onClick={() =>
              setNav({
                ...nav,
                utilityLinks: [
                  ...nav.utilityLinks,
                  { id: `util-${Date.now()}`, label: "New Link", href: "/", isVisible: true },
                ],
              })
            }
            className="btn-outline-navy min-h-[36px] px-3 text-xs"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Link</span>
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {nav.utilityLinks.map((link, idx) => (
            <div
              key={link.id}
              className="flex flex-wrap items-center gap-2 rounded-sm border border-border-subtle bg-ice/40 p-2.5"
            >
              <input
                type="text"
                value={link.label}
                onChange={(e) => {
                  const next = [...nav.utilityLinks];
                  next[idx] = { ...link, label: e.target.value };
                  setNav({ ...nav, utilityLinks: next });
                }}
                placeholder="Label"
                className="min-h-[38px] min-w-[140px] flex-1 rounded-sm border border-border-subtle bg-white px-2.5 text-sm"
              />
              <input
                type="text"
                value={link.href}
                onChange={(e) => {
                  const next = [...nav.utilityLinks];
                  next[idx] = { ...link, href: e.target.value };
                  setNav({ ...nav, utilityLinks: next });
                }}
                placeholder="/path"
                className="min-h-[38px] min-w-[140px] flex-1 rounded-sm border border-border-subtle bg-white px-2.5 font-mono text-xs"
              />
              <label className="inline-flex items-center gap-1.5 px-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={link.isVisible !== false}
                  onChange={(e) => {
                    const next = [...nav.utilityLinks];
                    next[idx] = { ...link, isVisible: e.target.checked };
                    setNav({ ...nav, utilityLinks: next });
                  }}
                />
                Visible
              </label>
              <button
                type="button"
                onClick={() =>
                  setNav({ ...nav, utilityLinks: moveItem(nav.utilityLinks, idx, -1) })
                }
                aria-label="Move up"
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border-subtle bg-white hover:border-cobalt"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setNav({ ...nav, utilityLinks: moveItem(nav.utilityLinks, idx, 1) })
                }
                aria-label="Move down"
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border-subtle bg-white hover:border-cobalt"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setNav({
                    ...nav,
                    utilityLinks: nav.utilityLinks.filter((_, i) => i !== idx),
                  })
                }
                aria-label="Delete"
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-status-error hover:bg-white"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Tier 2 Main Categories Dropdown Builder */}
      <section className="rounded-md border border-border-subtle bg-white p-6 shadow-card">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-bold text-navy-deep">
            Tier 2: Header Categories & Dropdowns
          </h2>
          <button
            type="button"
            onClick={() =>
              setNav({
                ...nav,
                mainCategories: [
                  ...nav.mainCategories,
                  {
                    id: `nav-cat-${Date.now()}`,
                    label: "New Category",
                    slug: "new-category",
                    href: "/shop",
                    isVisible: true,
                    subcategories: [],
                  },
                ],
              })
            }
            className="btn-outline-navy min-h-[36px] px-3 text-xs"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Category</span>
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {nav.mainCategories.map((cat, idx) => (
            <div key={cat.id} className="rounded-md border border-border-subtle bg-ice/40 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={cat.label}
                  onChange={(e) => {
                    const next = [...nav.mainCategories];
                    next[idx] = { ...cat, label: e.target.value };
                    setNav({ ...nav, mainCategories: next });
                  }}
                  placeholder="Label"
                  className="min-h-[38px] min-w-[140px] flex-1 rounded-sm border border-border-subtle bg-white px-2.5 text-sm font-bold"
                />
                <input
                  type="text"
                  value={cat.href}
                  onChange={(e) => {
                    const next = [...nav.mainCategories];
                    next[idx] = { ...cat, href: e.target.value };
                    setNav({ ...nav, mainCategories: next });
                  }}
                  placeholder="/shop/..."
                  className="min-h-[38px] min-w-[140px] flex-1 rounded-sm border border-border-subtle bg-white px-2.5 font-mono text-xs"
                />
                <label className="inline-flex items-center gap-1.5 px-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={cat.isVisible !== false}
                    onChange={(e) => {
                      const next = [...nav.mainCategories];
                      next[idx] = { ...cat, isVisible: e.target.checked };
                      setNav({ ...nav, mainCategories: next });
                    }}
                  />
                  Visible
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setNav({ ...nav, mainCategories: moveItem(nav.mainCategories, idx, -1) })
                  }
                  className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border-subtle bg-white"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setNav({ ...nav, mainCategories: moveItem(nav.mainCategories, idx, 1) })
                  }
                  className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border-subtle bg-white"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setNav({
                      ...nav,
                      mainCategories: nav.mainCategories.filter((_, i) => i !== idx),
                    })
                  }
                  className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-status-error hover:bg-white"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {/* Subcategories */}
              <div className="mt-3 border-t border-border-subtle pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase text-text-muted">
                    Dropdown Subcategories
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = [...nav.mainCategories];
                      next[idx] = {
                        ...cat,
                        subcategories: [
                          ...(cat.subcategories || []),
                          { label: "Subcategory", slug: "sub", href: cat.href },
                        ],
                      };
                      setNav({ ...nav, mainCategories: next });
                    }}
                    className="text-xs font-bold text-cobalt hover:underline"
                  >
                    + Add Subcategory
                  </button>
                </div>
                <div className="mt-2 space-y-1.5">
                  {(cat.subcategories || []).map((sub, sIdx) => (
                    <div key={`${sub.slug}-${sIdx}`} className="flex flex-wrap gap-2">
                      <input
                        type="text"
                        value={sub.label}
                        onChange={(e) => {
                          const next = [...nav.mainCategories];
                          const subs = [...cat.subcategories];
                          subs[sIdx] = { ...sub, label: e.target.value };
                          next[idx] = { ...cat, subcategories: subs };
                          setNav({ ...nav, mainCategories: next });
                        }}
                        className="min-h-[34px] flex-1 rounded-sm border border-border-subtle bg-white px-2.5 text-xs"
                      />
                      <input
                        type="text"
                        value={sub.href}
                        onChange={(e) => {
                          const next = [...nav.mainCategories];
                          const subs = [...cat.subcategories];
                          subs[sIdx] = { ...sub, href: e.target.value };
                          next[idx] = { ...cat, subcategories: subs };
                          setNav({ ...nav, mainCategories: next });
                        }}
                        className="min-h-[34px] flex-1 rounded-sm border border-border-subtle bg-white px-2.5 font-mono text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...nav.mainCategories];
                          next[idx] = {
                            ...cat,
                            subcategories: cat.subcategories.filter((_, i) => i !== sIdx),
                          };
                          setNav({ ...nav, mainCategories: next });
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center text-status-error"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Header CTA & Footer Columns */}
      <section className="rounded-md border border-border-subtle bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-navy-deep">
          Header CTA & 4-Column Footer Links
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 rounded-sm border border-border-subtle bg-ice/40 p-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase text-navy-deep">
              Header CTA Label
            </label>
            <input
              type="text"
              value={nav.ctaButton.label}
              onChange={(e) =>
                setNav({ ...nav, ctaButton: { ...nav.ctaButton, label: e.target.value } })
              }
              className="mt-1 min-h-[40px] w-full rounded-sm border border-border-subtle bg-white px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-navy-deep">
              Header CTA URL
            </label>
            <input
              type="text"
              value={nav.ctaButton.href}
              onChange={(e) =>
                setNav({ ...nav, ctaButton: { ...nav.ctaButton, href: e.target.value } })
              }
              className="mt-1 min-h-[40px] w-full rounded-sm border border-border-subtle bg-white px-3 font-mono text-xs"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {nav.footerColumns.map((col, cIdx) => (
            <div key={col.id} className="rounded-md border border-border-subtle bg-ice/40 p-4">
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={col.title}
                  onChange={(e) => {
                    const next = [...nav.footerColumns];
                    next[cIdx] = { ...col, title: e.target.value };
                    setNav({ ...nav, footerColumns: next });
                  }}
                  className="min-h-[38px] flex-1 rounded-sm border border-border-subtle bg-white px-3 text-sm font-bold text-navy-deep"
                />
                <button
                  type="button"
                  onClick={() => {
                    const next = [...nav.footerColumns];
                    next[cIdx] = {
                      ...col,
                      links: [...col.links, { label: "New Link", href: "/" }],
                    };
                    setNav({ ...nav, footerColumns: next });
                  }}
                  className="text-xs font-bold text-cobalt hover:underline"
                >
                  + Add Link
                </button>
              </div>
              <div className="mt-3 space-y-2">
                {col.links.map((link, lIdx) => (
                  <div key={`${link.href}-${lIdx}`} className="flex gap-2">
                    <input
                      type="text"
                      value={link.label}
                      onChange={(e) => {
                        const next = [...nav.footerColumns];
                        const links = [...col.links];
                        links[lIdx] = { ...link, label: e.target.value };
                        next[cIdx] = { ...col, links };
                        setNav({ ...nav, footerColumns: next });
                      }}
                      className="min-h-[36px] flex-1 rounded-sm border border-border-subtle bg-white px-2.5 text-xs"
                    />
                    <input
                      type="text"
                      value={link.href}
                      onChange={(e) => {
                        const next = [...nav.footerColumns];
                        const links = [...col.links];
                        links[lIdx] = { ...link, href: e.target.value };
                        next[cIdx] = { ...col, links };
                        setNav({ ...nav, footerColumns: next });
                      }}
                      className="min-h-[36px] flex-1 rounded-sm border border-border-subtle bg-white px-2.5 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...nav.footerColumns];
                        next[cIdx] = {
                          ...col,
                          links: col.links.filter((_, i) => i !== lIdx),
                        };
                        setNav({ ...nav, footerColumns: next });
                      }}
                      className="inline-flex h-9 w-9 items-center justify-center text-status-error"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="fixed bottom-4 right-4 z-30">
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="btn-primary min-h-[48px] px-6 shadow-floating"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>{saving ? "Saving..." : "Save Navigation & Footer"}</span>
        </button>
      </div>
    </div>
  );
}
