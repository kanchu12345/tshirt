"use client";

import React, { useMemo, useState } from "react";
import { Edit3, Plus, Search, Trash2, X } from "lucide-react";
import type { CmsCategory, CmsProduct } from "@/lib/cms-types";
import { formatLkr } from "@/lib/format";
import { useStore } from "@/context/StoreContext";
import { CmsImage } from "@/components/ui/CmsImage";
import { MediaPickerField, MediaPickerModal } from "@/components/admin/MediaPickerModal";

interface AdminCatalogClientProps {
  initialProducts: CmsProduct[];
  initialCategories: CmsCategory[];
}

function emptyProduct(defaultCategorySlug: string): Omit<CmsProduct, "id"> & { id?: string } {
  return {
    title: "",
    slug: "",
    sku: "",
    categorySlug: defaultCategorySlug,
    shortDescription: "",
    description: "",
    fabric: "100% Combed Cotton",
    gsm: "180 GSM",
    fit: "Regular",
    moq: 20,
    startingPriceLkr: 1850,
    compareAtPriceLkr: null,
    badge: "",
    printMethods: ["Screen Printing", "DTF Printing"],
    colors: [{ name: "Midnight Navy", hex: "#06142B" }],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    imageUrl: "",
    imageAlt: "",
    galleryImages: [],
    featured: false,
    isVisible: true,
    seoTitle: "",
    seoDescription: "",
  };
}

function emptyCategory(order: number): Omit<CmsCategory, "id"> & { id?: string } {
  return {
    name: "",
    slug: "",
    description: "",
    imageUrl: "",
    imageAlt: "",
    subcategories: [],
    displayOrder: order,
    seoTitle: "",
    seoDescription: "",
    isVisible: true,
  };
}

export function AdminCatalogClient({
  initialProducts,
  initialCategories,
}: AdminCatalogClientProps) {
  const { showToast } = useStore();
  const [tab, setTab] = useState<"products" | "categories">("products");
  const [products, setProducts] = useState<CmsProduct[]>(initialProducts);
  const [categories, setCategories] = useState<CmsCategory[]>(initialCategories);

  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");

  // Product editor state
  const [editingProd, setEditingProd] = useState<(Omit<CmsProduct, "id"> & { id?: string }) | null>(
    null
  );
  const [galleryPickerOpen, setGalleryPickerOpen] = useState(false);
  const [savingProd, setSavingProd] = useState(false);

  // Category editor state
  const [editingCat, setEditingCat] = useState<(Omit<CmsCategory, "id"> & { id?: string }) | null>(
    null
  );
  const [savingCat, setSavingCat] = useState(false);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (catFilter !== "all" && p.categorySlug !== catFilter) return false;
      if (search.trim()) {
        const needle = search.toLowerCase();
        if (
          !p.title.toLowerCase().includes(needle) &&
          !(p.sku || "").toLowerCase().includes(needle) &&
          !p.slug.toLowerCase().includes(needle)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [products, catFilter, search]);

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProd) return;
    setSavingProd(true);
    try {
      const isEdit = Boolean(editingProd.id);
      const res = await fetch("/api/cms/products", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingProd),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        if (isEdit) {
          setProducts((prev) => prev.map((p) => (p.id === json.data.id ? json.data : p)));
        } else {
          setProducts((prev) => [json.data, ...prev]);
        }
        setEditingProd(null);
        showToast(isEdit ? "Product updated!" : "Product created!");
      } else {
        showToast(json?.error?.message || "Failed to save product.");
      }
    } finally {
      setSavingProd(false);
    }
  };

  const handleDeleteProduct = async (id: string, title: string) => {
    if (!window.confirm(`Delete product "${title}"?`)) return;
    const res = await fetch(`/api/cms/products?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast("Product deleted");
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat) return;
    setSavingCat(true);
    try {
      const isEdit = Boolean(editingCat.id);
      const res = await fetch("/api/cms/categories", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingCat),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        if (isEdit) {
          setCategories((prev) => prev.map((c) => (c.id === json.data.id ? json.data : c)));
        } else {
          setCategories((prev) => [...prev, json.data]);
        }
        setEditingCat(null);
        showToast(isEdit ? "Category updated!" : "Category created!");
      } else {
        showToast(json?.error?.message || "Failed to save category.");
      }
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    const res = await fetch(`/api/cms/categories?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast("Category deleted");
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("products")}
            className={`min-h-[40px] rounded-sm px-4 text-xs font-bold uppercase tracking-wider ${
              tab === "products" ? "bg-cobalt text-white" : "bg-white text-navy-deep"
            }`}
          >
            Products ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("categories")}
            className={`min-h-[40px] rounded-sm px-4 text-xs font-bold uppercase tracking-wider ${
              tab === "categories" ? "bg-cobalt text-white" : "bg-white text-navy-deep"
            }`}
          >
            Categories ({categories.length})
          </button>
        </div>

        {tab === "products" ? (
          <button
            type="button"
            onClick={() => setEditingProd(emptyProduct(categories[0]?.slug || "t-shirts"))}
            className="btn-primary min-h-[40px] px-4 text-xs"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Product</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setEditingCat(emptyCategory(categories.length + 1))}
            className="btn-primary min-h-[40px] px-4 text-xs"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Category</span>
          </button>
        )}
      </div>

      {/* PRODUCTS TAB */}
      {tab === "products" && (
        <section className="rounded-md border border-border-subtle bg-white shadow-card">
          <div className="flex flex-wrap items-center gap-3 border-b border-border-subtle p-4">
            <div className="relative min-w-[200px] flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products by title, SKU, slug..."
                className="min-h-[40px] w-full rounded-sm border border-border-subtle bg-ice/40 pl-9 pr-3 text-sm"
              />
            </div>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="min-h-[40px] rounded-sm border border-border-subtle bg-white px-3 text-sm font-semibold"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead className="bg-ice text-xs font-bold uppercase text-navy-deep">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price / MOQ</th>
                  <th className="px-4 py-3">Flags</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-ice/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-10 shrink-0 overflow-hidden rounded-sm border border-border-subtle bg-ice">
                          <CmsImage
                            src={p.imageUrl}
                            alt={p.imageAlt || p.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-navy-deep">{p.title}</p>
                          <p className="font-mono text-xs text-text-muted">
                            {p.gsm} · /{p.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-text-secondary">
                      {p.categorySlug}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      <p className="font-bold text-navy-deep">{formatLkr(p.startingPriceLkr)}</p>
                      <p className="text-text-muted">MOQ {p.moq}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="flex flex-wrap gap-1">
                        {p.featured && (
                          <span className="rounded-sm bg-cobalt px-2 py-0.5 text-[10px] font-bold text-white">
                            Featured
                          </span>
                        )}
                        <span
                          className={`rounded-sm px-2 py-0.5 text-[10px] font-bold ${
                            p.isVisible === false
                              ? "bg-status-error/15 text-status-error"
                              : "bg-status-success/15 text-status-success"
                          }`}
                        >
                          {p.isVisible === false ? "Hidden" : "Live"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingProd(p)}
                          className="btn-outline-navy min-h-[34px] px-3 text-xs"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id, p.title)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-status-error hover:bg-ice"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* CATEGORIES TAB */}
      {tab === "categories" && (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {categories
            .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999))
            .map((cat) => (
              <div
                key={cat.id}
                className="flex flex-col justify-between overflow-hidden rounded-md border border-border-subtle bg-white shadow-card"
              >
                <div>
                  <div className="aspect-[16/9] bg-ice">
                    <CmsImage
                      src={cat.imageUrl}
                      alt={cat.imageAlt || cat.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-cobalt">
                        Order #{cat.displayOrder}
                      </span>
                      <span className="font-mono text-xs text-text-muted">/{cat.slug}</span>
                    </div>
                    <h3 className="mt-1 font-display text-base font-bold text-navy-deep">
                      {cat.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-text-secondary">
                      {cat.description}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-border-subtle bg-ice/40 px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => setEditingCat(cat)}
                    className="btn-outline-navy min-h-[34px] px-3 text-xs"
                  >
                    Edit Category
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat.id, cat.name)}
                    className="inline-flex h-8 w-8 items-center justify-center text-status-error"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
        </section>
      )}

      {/* PRODUCT EDITOR MODAL */}
      {editingProd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button
            type="button"
            onClick={() => setEditingProd(null)}
            className="fixed inset-0 bg-navy-deep/70"
          />
          <form
            onSubmit={handleSaveProduct}
            className="relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg bg-white shadow-drawer"
          >
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-border-subtle bg-navy-deep px-5 text-white">
              <h2 className="font-display text-base font-bold">
                {editingProd.id ? `Edit Product: ${editingProd.title}` : "Add New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setEditingProd(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm text-white hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5 text-sm">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase">Title *</label>
                  <input
                    type="text"
                    required
                    value={editingProd.title}
                    onChange={(e) => setEditingProd({ ...editingProd, title: e.target.value })}
                    className="mt-1 min-h-[40px] w-full rounded-sm border border-border-subtle px-3"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase">Slug (auto if blank)</label>
                  <input
                    type="text"
                    value={editingProd.slug}
                    onChange={(e) => setEditingProd({ ...editingProd, slug: e.target.value })}
                    className="mt-1 min-h-[40px] w-full rounded-sm border border-border-subtle px-3 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase">Category *</label>
                  <select
                    value={editingProd.categorySlug}
                    onChange={(e) =>
                      setEditingProd({ ...editingProd, categorySlug: e.target.value })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-sm border border-border-subtle px-3"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase">Badge (e.g. Best Seller)</label>
                  <input
                    type="text"
                    value={editingProd.badge || ""}
                    onChange={(e) => setEditingProd({ ...editingProd, badge: e.target.value })}
                    className="mt-1 min-h-[40px] w-full rounded-sm border border-border-subtle px-3"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase">Price (LKR) *</label>
                  <input
                    type="number"
                    required
                    value={editingProd.startingPriceLkr}
                    onChange={(e) =>
                      setEditingProd({
                        ...editingProd,
                        startingPriceLkr: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-sm border border-border-subtle px-3 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase">MOQ (pcs)</label>
                  <input
                    type="number"
                    min={1}
                    value={editingProd.moq}
                    onChange={(e) =>
                      setEditingProd({ ...editingProd, moq: Number(e.target.value) || 1 })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-sm border border-border-subtle px-3 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase">Fabric</label>
                  <input
                    type="text"
                    value={editingProd.fabric}
                    onChange={(e) => setEditingProd({ ...editingProd, fabric: e.target.value })}
                    className="mt-1 min-h-[40px] w-full rounded-sm border border-border-subtle px-3"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase">GSM</label>
                  <input
                    type="text"
                    value={editingProd.gsm}
                    onChange={(e) => setEditingProd({ ...editingProd, gsm: e.target.value })}
                    className="mt-1 min-h-[40px] w-full rounded-sm border border-border-subtle px-3"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase">Short Description</label>
                <textarea
                  rows={2}
                  value={editingProd.shortDescription}
                  onChange={(e) =>
                    setEditingProd({ ...editingProd, shortDescription: e.target.value })
                  }
                  className="mt-1 w-full rounded-sm border border-border-subtle p-2.5"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase">Full Description</label>
                <textarea
                  rows={3}
                  value={editingProd.description}
                  onChange={(e) =>
                    setEditingProd({ ...editingProd, description: e.target.value })
                  }
                  className="mt-1 w-full rounded-sm border border-border-subtle p-2.5"
                />
              </div>

              <MediaPickerField
                label="Primary Product Image"
                value={editingProd.imageUrl}
                onChange={(url) => setEditingProd({ ...editingProd, imageUrl: url })}
                altValue={editingProd.imageAlt}
                onAltChange={(alt) => setEditingProd({ ...editingProd, imageAlt: alt })}
              />

              {/* Gallery Images */}
              <div className="rounded-md border border-border-subtle bg-ice/40 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-navy-deep">
                    Gallery Images ({(editingProd.galleryImages || []).length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setGalleryPickerOpen(true)}
                    className="btn-outline-navy min-h-[32px] px-3 text-xs"
                  >
                    + Add Gallery Image
                  </button>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {(editingProd.galleryImages || []).map((url, idx) => (
                    <div key={`${url}-${idx}`} className="relative h-16 w-14 overflow-hidden rounded-sm border bg-white">
                      <CmsImage src={url} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProd({
                            ...editingProd,
                            galleryImages: editingProd.galleryImages.filter((_, i) => i !== idx),
                          })
                        }
                        className="absolute right-0.5 top-0.5 rounded-full bg-navy-deep/80 p-0.5 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Colors */}
              <div className="rounded-md border border-border-subtle bg-ice/40 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-navy-deep">Colors</span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProd({
                        ...editingProd,
                        colors: [...editingProd.colors, { name: "Navy", hex: "#06142B" }],
                      })
                    }
                    className="text-xs font-bold text-cobalt hover:underline"
                  >
                    + Add Color
                  </button>
                </div>
                <div className="mt-2 space-y-2">
                  {editingProd.colors.map((col, cIdx) => (
                    <div key={cIdx} className="flex items-center gap-2">
                      <input
                        type="color"
                        value={col.hex}
                        onChange={(e) => {
                          const next = [...editingProd.colors];
                          next[cIdx] = { ...col, hex: e.target.value };
                          setEditingProd({ ...editingProd, colors: next });
                        }}
                        className="h-9 w-12 cursor-pointer rounded-sm border"
                      />
                      <input
                        type="text"
                        value={col.name}
                        onChange={(e) => {
                          const next = [...editingProd.colors];
                          next[cIdx] = { ...col, name: e.target.value };
                          setEditingProd({ ...editingProd, colors: next });
                        }}
                        className="min-h-[36px] flex-1 rounded-sm border bg-white px-2.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProd({
                            ...editingProd,
                            colors: editingProd.colors.filter((_, i) => i !== cIdx),
                          })
                        }
                        className="text-status-error"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={editingProd.featured}
                    onChange={(e) =>
                      setEditingProd({ ...editingProd, featured: e.target.checked })
                    }
                  />
                  Featured on Homepage
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={editingProd.isVisible !== false}
                    onChange={(e) =>
                      setEditingProd({ ...editingProd, isVisible: e.target.checked })
                    }
                  />
                  Visible in Storefront
                </label>
              </div>
            </div>

            <div className="flex shrink-0 justify-end gap-2 border-t border-border-subtle bg-ice px-5 py-3">
              <button
                type="button"
                onClick={() => setEditingProd(null)}
                className="btn-outline-navy px-4 text-xs"
              >
                Cancel
              </button>
              <button type="submit" disabled={savingProd} className="btn-primary px-5 text-xs">
                {savingProd ? "Saving..." : "Save Product"}
              </button>
            </div>
          </form>

          <MediaPickerModal
            isOpen={galleryPickerOpen}
            onClose={() => setGalleryPickerOpen(false)}
            onSelect={(asset) =>
              setEditingProd((prev) =>
                prev
                  ? { ...prev, galleryImages: [...(prev.galleryImages || []), asset.url] }
                  : prev
              )
            }
          />
        </div>
      )}

      {/* CATEGORY EDITOR MODAL */}
      {editingCat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button
            type="button"
            onClick={() => setEditingCat(null)}
            className="fixed inset-0 bg-navy-deep/70"
          />
          <form
            onSubmit={handleSaveCategory}
            className="relative z-10 flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-lg bg-white shadow-drawer"
          >
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-border-subtle bg-navy-deep px-5 text-white">
              <h2 className="font-display text-base font-bold">
                {editingCat.id ? `Edit Category: ${editingCat.name}` : "Add Category"}
              </h2>
              <button
                type="button"
                onClick={() => setEditingCat(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm text-white hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5 text-sm">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase">Name *</label>
                  <input
                    type="text"
                    required
                    value={editingCat.name}
                    onChange={(e) => setEditingCat({ ...editingCat, name: e.target.value })}
                    className="mt-1 min-h-[40px] w-full rounded-sm border border-border-subtle px-3"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase">Slug</label>
                  <input
                    type="text"
                    value={editingCat.slug}
                    onChange={(e) => setEditingCat({ ...editingCat, slug: e.target.value })}
                    className="mt-1 min-h-[40px] w-full rounded-sm border border-border-subtle px-3 font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase">Description</label>
                <textarea
                  rows={3}
                  value={editingCat.description}
                  onChange={(e) => setEditingCat({ ...editingCat, description: e.target.value })}
                  className="mt-1 w-full rounded-sm border border-border-subtle p-2.5"
                />
              </div>

              <MediaPickerField
                label="Category Cover Image"
                value={editingCat.imageUrl}
                onChange={(url) => setEditingCat({ ...editingCat, imageUrl: url })}
                altValue={editingCat.imageAlt}
                onAltChange={(alt) => setEditingCat({ ...editingCat, imageAlt: alt })}
              />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase">Display Order</label>
                  <input
                    type="number"
                    value={editingCat.displayOrder}
                    onChange={(e) =>
                      setEditingCat({ ...editingCat, displayOrder: Number(e.target.value) || 1 })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-sm border border-border-subtle px-3 font-mono"
                  />
                </div>
                <label className="mt-6 inline-flex items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={editingCat.isVisible !== false}
                    onChange={(e) =>
                      setEditingCat({ ...editingCat, isVisible: e.target.checked })
                    }
                  />
                  Visible on Storefront
                </label>
              </div>
            </div>

            <div className="flex shrink-0 justify-end gap-2 border-t border-border-subtle bg-ice px-5 py-3">
              <button
                type="button"
                onClick={() => setEditingCat(null)}
                className="btn-outline-navy px-4 text-xs"
              >
                Cancel
              </button>
              <button type="submit" disabled={savingCat} className="btn-primary px-5 text-xs">
                {savingCat ? "Saving..." : "Save Category"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
