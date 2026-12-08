"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { LayoutGrid, List, SlidersHorizontal, X } from "lucide-react";
import type { CmsCategory, CmsProduct, CmsSiteSettings } from "@/lib/cms-types";
import { formatLkr } from "@/lib/format";
import { ProductCard } from "@/components/product/ProductCard";
import { CmsImage } from "@/components/ui/CmsImage";
import { useStore } from "@/context/StoreContext";

interface ShopCatalogClientProps {
  initialProducts: CmsProduct[];
  categories: CmsCategory[];
  siteSettings: CmsSiteSettings;
  heading: string;
  subheading: string;
  bannerImageUrl?: string;
  bannerImageAlt?: string;
  initialCategory?: string;
  initialQuery?: string;
  hideCategoryFilter?: boolean;
}

const ALL_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "Free Size (Adjustable)"];
const PRINT_METHODS = [
  "Screen Printing",
  "DTF Printing",
  "Embroidery",
  "Sublimation",
];

interface FilterGroupsProps {
  hideCategoryFilter: boolean;
  categories: CmsCategory[];
  selectedCategories: string[];
  selectedMethods: string[];
  selectedSizes: string[];
  onToggleCategory: (slug: string) => void;
  onToggleMethod: (method: string) => void;
  onToggleSize: (size: string) => void;
}

function FilterGroups({
  hideCategoryFilter,
  categories,
  selectedCategories,
  selectedMethods,
  selectedSizes,
  onToggleCategory,
  onToggleMethod,
  onToggleSize,
}: FilterGroupsProps) {
  return (
    <div className="space-y-6">
      {!hideCategoryFilter && categories.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-navy-deep">
            Category
          </h3>
          <div className="mt-2.5 space-y-1">
            {categories.map((cat) => {
              const checked = selectedCategories.includes(cat.slug);
              return (
                <label
                  key={cat.id}
                  className="flex min-h-[38px] cursor-pointer items-center gap-2.5 rounded-sm px-2 text-sm text-text-secondary hover:bg-ice hover:text-navy-deep"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleCategory(cat.slug)}
                    className="h-4 w-4 rounded border-border-subtle accent-cobalt"
                  />
                  <span>{cat.name}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-navy-deep">
          Print / Branding Method
        </h3>
        <div className="mt-2.5 space-y-1">
          {PRINT_METHODS.map((method) => {
            const checked = selectedMethods.includes(method);
            return (
              <label
                key={method}
                className="flex min-h-[38px] cursor-pointer items-center gap-2.5 rounded-sm px-2 text-sm text-text-secondary hover:bg-ice hover:text-navy-deep"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleMethod(method)}
                  className="h-4 w-4 rounded border-border-subtle accent-cobalt"
                />
                <span>{method}</span>
              </label>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-navy-deep">
          Sizes
        </h3>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {ALL_SIZES.slice(0, 6).map((size) => {
            const active = selectedSizes.includes(size);
            return (
              <button
                key={size}
                type="button"
                onClick={() => onToggleSize(size)}
                aria-pressed={active}
                className={`min-h-[38px] min-w-[46px] rounded-sm px-2.5 text-xs font-bold transition-colors ${
                  active
                    ? "bg-cobalt text-white"
                    : "border border-border-subtle bg-white text-navy-deep hover:border-cobalt"
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ShopCatalogClient({
  initialProducts,
  categories,
  siteSettings,
  heading,
  subheading,
  bannerImageUrl,
  bannerImageAlt,
  initialCategory = "",
  initialQuery = "",
  hideCategoryFilter = false,
}: ShopCatalogClientProps) {
  const { openQuickView } = useStore();
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() =>
    initialCategory ? [initialCategory] : []
  );
  const [selectedMethods, setSelectedMethods] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState("featured");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    const cat = sp.get("category");
    const q = sp.get("q");
    if (cat && !initialCategory) {
      setSelectedCategories([cat]);
    }
    if (q && !initialQuery) {
      setSearchQuery(q);
    }
  }, [initialCategory, initialQuery]);

  const visibleCategories = useMemo(
    () =>
      categories
        .filter((c) => c.isVisible !== false)
        .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999)),
    [categories]
  );

  const toggleItem = (
    list: string[],
    value: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  const clearAll = () => {
    setSelectedCategories([]);
    setSelectedMethods([]);
    setSelectedSizes([]);
    setSearchQuery("");
  };

  const filteredProducts = useMemo(() => {
    let result = initialProducts.filter((p) => {
      if (p.isVisible === false) return false;
      if (selectedCategories.length > 0 && !selectedCategories.includes(p.categorySlug)) {
        return false;
      }
      if (
        selectedMethods.length > 0 &&
        !selectedMethods.some((m) => (p.printMethods || []).includes(m))
      ) {
        return false;
      }
      if (selectedSizes.length > 0 && !selectedSizes.some((s) => (p.sizes || []).includes(s))) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${p.title} ${p.categorySlug} ${p.fabric} ${p.gsm} ${p.shortDescription}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      result = [...result].sort((a, b) => a.startingPriceLkr - b.startingPriceLkr);
    } else if (sortBy === "price-desc") {
      result = [...result].sort((a, b) => b.startingPriceLkr - a.startingPriceLkr);
    } else if (sortBy === "featured") {
      result = [...result].sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return result;
  }, [
    initialProducts,
    selectedCategories,
    selectedMethods,
    selectedSizes,
    searchQuery,
    sortBy,
  ]);

  const activeChips: { label: string; onRemove: () => void }[] = [
    ...selectedCategories.map((slug) => {
      const cat = visibleCategories.find((c) => c.slug === slug);
      return {
        label: `Category: ${cat?.name || slug}`,
        onRemove: () => toggleItem(selectedCategories, slug, setSelectedCategories),
      };
    }),
    ...selectedMethods.map((m) => ({
      label: `Method: ${m}`,
      onRemove: () => toggleItem(selectedMethods, m, setSelectedMethods),
    })),
    ...selectedSizes.map((s) => ({
      label: `Size: ${s}`,
      onRemove: () => toggleItem(selectedSizes, s, setSelectedSizes),
    })),
    ...(searchQuery.trim()
      ? [{ label: `Search: "${searchQuery.trim()}"`, onRemove: () => setSearchQuery("") }]
      : []),
  ];

  return (
    <div>
      {/* Navy Category Header Banner */}
      <section className="dark-surface relative overflow-hidden bg-navy py-10 text-white lg:py-14">
        {bannerImageUrl && (
          <div className="absolute inset-0 opacity-20">
            <CmsImage
              src={bannerImageUrl}
              alt={bannerImageAlt || heading}
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <div className="container-page relative z-10">
          <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-2 text-xs text-silver">
            <Link href="/" className="hover:text-sky-accent hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/shop" className="hover:text-sky-accent hover:underline">
              Shop
            </Link>
            {hideCategoryFilter && (
              <>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-white">{heading}</span>
              </>
            )}
          </nav>
          <h1 className="text-h1 text-white">{heading}</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#E2E8F0] sm:text-base">{subheading}</p>
        </div>
      </section>

      <div className="container-page py-8 lg:py-12">
        {/* Mobile Filter & Sort Bar */}
        <div className="sticky top-[60px] z-20 -mx-4 mb-5 border-b border-border-subtle bg-white/95 px-4 py-2.5 backdrop-blur-sm lg:hidden">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-border-subtle bg-ice px-3.5 text-sm font-bold text-navy-deep"
            >
              <SlidersHorizontal className="h-4 w-4 text-cobalt" aria-hidden="true" />
              <span>Filter{activeChips.length > 0 ? ` (${activeChips.length})` : ""}</span>
            </button>

            <div className="flex items-center gap-2">
              <label htmlFor="mobile-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="mobile-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="min-h-[44px] rounded-sm border border-border-subtle bg-white px-3 text-sm font-semibold text-navy-deep"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-5">
              <div className="rounded-md border border-border-subtle bg-white p-5 shadow-card">
                <div className="mb-4 flex items-center justify-between border-b border-border-subtle pb-3">
                  <h2 className="font-display text-sm font-bold uppercase tracking-wider text-navy-deep">
                    Filters
                  </h2>
                  {activeChips.length > 0 && (
                    <button
                      type="button"
                      onClick={clearAll}
                      className="text-xs font-bold text-cobalt hover:underline"
                    >
                      Clear all
                    </button>
                  )}
                </div>
                <FilterGroups
                  hideCategoryFilter={hideCategoryFilter}
                  categories={visibleCategories}
                  selectedCategories={selectedCategories}
                  selectedMethods={selectedMethods}
                  selectedSizes={selectedSizes}
                  onToggleCategory={(slug) =>
                    toggleItem(selectedCategories, slug, setSelectedCategories)
                  }
                  onToggleMethod={(m) => toggleItem(selectedMethods, m, setSelectedMethods)}
                  onToggleSize={(s) => toggleItem(selectedSizes, s, setSelectedSizes)}
                />
              </div>

              {/* Bulk Quote Sidebar Card */}
              <div className="dark-surface rounded-md border-l-4 border-sky-accent bg-navy p-5 text-white">
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-sky-accent">
                  Need Bulk Pricing?
                </p>
                <h3 className="mt-1 font-display text-base font-bold text-white">
                  Custom Branding & Tier Discounts
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-silver">
                  Save up to 35% on 50+, 100+, and 500+ unit orders from {siteSettings.city}.
                </p>
                <Link href="/get-a-quote" className="btn-white mt-4 w-full text-xs">
                  Get a Free Quote
                </Link>
              </div>
            </div>
          </aside>

          {/* Catalog Content */}
          <div className="min-w-0">
            {/* Desktop Controls Bar */}
            <div className="mb-5 hidden items-center justify-between gap-4 rounded-md border border-border-subtle bg-ice px-4 py-3 lg:flex">
              <p className="text-sm font-medium text-text-secondary">
                Showing <span className="font-bold text-navy-deep">{filteredProducts.length}</span>{" "}
                {filteredProducts.length === 1 ? "product" : "products"}
              </p>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 rounded-sm border border-border-subtle bg-white p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    aria-label="Grid view"
                    aria-pressed={viewMode === "grid"}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-sm ${
                      viewMode === "grid" ? "bg-cobalt text-white" : "text-text-muted hover:text-navy-deep"
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    aria-label="List view"
                    aria-pressed={viewMode === "list"}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-sm ${
                      viewMode === "list" ? "bg-cobalt text-white" : "text-text-muted hover:text-navy-deep"
                    }`}
                  >
                    <List className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="desktop-sort" className="text-xs font-bold text-navy-deep">
                    Sort:
                  </label>
                  <select
                    id="desktop-sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="min-h-[38px] rounded-sm border border-border-subtle bg-white px-3 text-sm font-medium text-navy-deep"
                  >
                    <option value="featured">Featured</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Active Filter Chips */}
            {activeChips.length > 0 && (
              <div className="scrollbar-none mb-4 flex items-center gap-2 overflow-x-auto py-1 lg:flex-wrap">
                {activeChips.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={chip.onRemove}
                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full bg-navy-deep px-3 text-xs font-semibold text-white hover:bg-cobalt"
                  >
                    <span>{chip.label}</span>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex min-h-[36px] shrink-0 items-center px-2 text-xs font-bold text-cobalt underline underline-offset-4"
                >
                  Clear all
                </button>
              </div>
            )}

            {filteredProducts.length === 0 ? (
              <div className="rounded-md border border-border-subtle bg-ice p-10 text-center">
                <h2 className="font-display text-lg font-bold text-navy-deep">
                  No matching apparel found
                </h2>
                <p className="mt-1 text-sm text-text-secondary">
                  Try clearing your active filters or contact our Homagama team for a custom run.
                </p>
                <button
                  type="button"
                  onClick={clearAll}
                  className="btn-primary mt-4 px-5"
                >
                  Reset Filters
                </button>
              </div>
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    currencySymbol={siteSettings.currencySymbol}
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredProducts.map((product) => (
                  <article
                    key={product.id}
                    className="flex flex-col gap-4 rounded-md border border-border-subtle bg-white p-4 transition-shadow hover:shadow-card-hover sm:flex-row"
                  >
                    <Link
                      href={`/products/${product.slug}`}
                      className="aspect-[4/5] w-full shrink-0 overflow-hidden rounded-sm bg-ice sm:w-44"
                    >
                      <CmsImage
                        src={product.imageUrl}
                        alt={product.imageAlt || product.title}
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold uppercase text-cobalt">
                            {product.gsm} · {product.fabric}
                          </span>
                          <span className="rounded-sm bg-ice px-2 py-0.5 font-mono text-[11px] font-bold text-navy-deep">
                            MOQ {product.moq} pcs
                          </span>
                        </div>
                        <h3 className="mt-1 font-display text-lg font-bold text-navy-deep">
                          <Link href={`/products/${product.slug}`} className="hover:text-cobalt hover:underline">
                            {product.title}
                          </Link>
                        </h3>
                        <p className="mt-1.5 text-sm text-text-secondary">
                          {product.shortDescription}
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3">
                        <span className="font-mono text-lg font-bold tabular-nums text-navy-deep">
                          {formatLkr(product.startingPriceLkr, siteSettings.currencySymbol)}
                        </span>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => openQuickView(product, 0)}
                            className="btn-primary px-4 text-xs"
                          >
                            Quick Add
                          </button>
                          <Link
                            href={`/get-a-quote?product=${encodeURIComponent(product.slug)}`}
                            className="btn-outline-navy px-4 text-xs"
                          >
                            Bulk Quote
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter Products"
        >
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setMobileFilterOpen(false)}
            className="fixed inset-0 z-40 bg-navy-deep/65"
          />
          <div className="relative z-50 flex h-dvh-screen w-[min(320px,85vw)] flex-col bg-white shadow-drawer">
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-border-subtle bg-navy-deep px-4 text-white">
              <h2 className="font-display text-base font-bold">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
                className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-white hover:bg-white/10"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="overscroll-contain flex-1 overflow-y-auto p-4">
              <FilterGroups
                hideCategoryFilter={hideCategoryFilter}
                categories={visibleCategories}
                selectedCategories={selectedCategories}
                selectedMethods={selectedMethods}
                selectedSizes={selectedSizes}
                onToggleCategory={(slug) =>
                  toggleItem(selectedCategories, slug, setSelectedCategories)
                }
                onToggleMethod={(m) => toggleItem(selectedMethods, m, setSelectedMethods)}
                onToggleSize={(s) => toggleItem(selectedSizes, s, setSelectedSizes)}
              />
            </div>
            <div className="safe-bottom shrink-0 border-t border-border-subtle bg-ice p-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={clearAll}
                  className="btn-outline-navy min-h-[44px]"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="btn-primary min-h-[44px]"
                >
                  Show {filteredProducts.length}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
