"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MessageCircle, Ruler, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { CmsSiteSettings } from "@/lib/cms-types";
import { buildWhatsAppUrl, formatLkr } from "@/lib/format";
import { SizePillSelector } from "@/components/ui/SizePillSelector";
import { CmsImage } from "@/components/ui/CmsImage";

interface QuickViewModalProps {
  siteSettings: CmsSiteSettings;
}

export function QuickViewModal({ siteSettings }: QuickViewModalProps) {
  const { quickViewState, closeQuickView, addToCart, openCart, openSizeGuide } = useStore();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState(false);

  useEffect(() => {
    if (quickViewState) {
      setSelectedColorIdx(quickViewState.colorIndex);
      const sizes = quickViewState.product.sizes || [];
      setSelectedSize(sizes.includes("M") ? "M" : sizes[0] ?? null);
      setSizeError(false);
    }
  }, [quickViewState]);

  if (!quickViewState) return null;

  const { product } = quickViewState;
  const activeColor = product.colors[selectedColorIdx] ?? product.colors[0];

  const handleAdd = () => {
    if (!selectedSize) {
      setSizeError(true);
      return;
    }
    addToCart({
      productId: product.id,
      slug: product.slug,
      sku: product.sku || product.id.toUpperCase(),
      name: product.title,
      gsmLabel: product.gsm,
      colorName: activeColor?.name || "Standard",
      colorHex: activeColor?.hex || "#06142B",
      size: selectedSize,
      priceLkr: product.startingPriceLkr,
      quantity: 1,
      imageUrl: activeColor?.imageUrl || product.imageUrl,
      imageAlt: product.imageAlt,
    });
    closeQuickView();
    openCart();
  };

  const whatsappUrl = buildWhatsAppUrl(
    `Hi ${siteSettings.brandName}! I'd like to order *${product.title}* in Size *${
      selectedSize ?? "M"
    }*, Colour *${activeColor?.name || "Standard"}* (${formatLkr(
      product.startingPriceLkr,
      siteSettings.currencySymbol
    )}).`,
    siteSettings.whatsappInternational
  );

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view: ${product.title}`}
    >
      <button
        type="button"
        aria-label="Close quick view"
        onClick={closeQuickView}
        className="fixed inset-0 bg-navy-deep/65 backdrop-blur-[1px]"
      />

      <div className="max-h-sheet relative z-10 flex w-full max-w-[780px] flex-col overflow-hidden rounded-t-2xl bg-white shadow-drawer sm:rounded-xl">
        {/* Mobile Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-border-subtle px-4 py-2.5 sm:hidden">
          <span className="font-mono text-xs font-semibold uppercase tracking-wide text-cobalt">
            {product.gsm} · MOQ {product.moq}
          </span>
          <button
            type="button"
            onClick={closeQuickView}
            aria-label="Close quick view"
            className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-navy-deep hover:bg-ice"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overscroll-contain safe-bottom flex-1 overflow-y-auto p-4 sm:p-6">
          <button
            type="button"
            onClick={closeQuickView}
            aria-label="Close quick view"
            className="absolute right-3 top-3 z-20 hidden h-11 w-11 items-center justify-center rounded-sm text-navy-deep hover:bg-ice sm:inline-flex"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-[260px_1fr] sm:gap-6">
            <div className="mx-auto aspect-[4/5] w-48 overflow-hidden rounded-md border border-border-subtle bg-ice sm:w-full">
              <CmsImage
                src={activeColor?.imageUrl || product.imageUrl}
                alt={
                  activeColor
                    ? `${product.title} - ${activeColor.name}`
                    : product.imageAlt || product.title
                }
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0">
              <p className="hidden font-mono text-xs font-semibold uppercase tracking-wide text-cobalt sm:block">
                {product.gsm} · {product.fabric} · MOQ {product.moq} pcs
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-navy-deep">
                {product.title}
              </h2>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="font-mono text-lg font-bold tabular-nums text-navy-deep">
                  {formatLkr(product.startingPriceLkr, siteSettings.currencySymbol)}
                </span>
                {product.compareAtPriceLkr && (
                  <span className="font-mono text-sm tabular-nums text-text-muted line-through">
                    {formatLkr(product.compareAtPriceLkr, siteSettings.currencySymbol)}
                  </span>
                )}
              </div>

              <p className="mt-2 line-clamp-2 text-xs text-text-secondary sm:text-sm">
                {product.shortDescription}
              </p>

              {/* Color Swatches */}
              {product.colors.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-text-secondary">
                    Colour: <span className="text-navy-deep">{activeColor?.name}</span>
                  </p>
                  <div className="-ml-2 mt-1 flex flex-wrap items-center">
                    {product.colors.map((color, idx) => {
                      const active = idx === selectedColorIdx;
                      return (
                        <button
                          key={color.name}
                          type="button"
                          onClick={() => setSelectedColorIdx(idx)}
                          aria-label={`Select colour ${color.name}`}
                          aria-pressed={active}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-full"
                        >
                          <span
                            className={`block h-6 w-6 rounded-full border border-black/20 transition-transform ${
                              active ? "ring-2 ring-cobalt ring-offset-2" : ""
                            }`}
                            style={{ backgroundColor: color.hex }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Size Selector */}
              <div className="mt-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-text-secondary">
                    Select Size ({selectedSize ?? "Choose"})
                  </span>
                  <button
                    type="button"
                    onClick={() => openSizeGuide()}
                    className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-cobalt underline underline-offset-4"
                  >
                    <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Size Guide</span>
                  </button>
                </div>

                <SizePillSelector
                  availableSizes={product.sizes}
                  selectedSize={selectedSize}
                  onSelect={(s) => {
                    setSelectedSize(s);
                    setSizeError(false);
                  }}
                  hasError={sizeError}
                />
              </div>

              {/* Actions */}
              <div className="mt-5 grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={handleAdd}
                  className="btn-primary flex min-h-[48px] w-full"
                >
                  Add to Bag · {formatLkr(product.startingPriceLkr, siteSettings.currencySymbol)}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-whatsapp flex min-h-[44px] px-3 text-xs"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                  <Link
                    href={`/products/${product.slug}`}
                    onClick={closeQuickView}
                    className="btn-outline-navy flex min-h-[44px] px-3 text-xs"
                  >
                    Full Specs
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
