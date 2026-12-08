"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import type { CmsProduct } from "@/lib/cms-types";
import { formatLkr } from "@/lib/format";
import { useStore } from "@/context/StoreContext";
import { CmsImage } from "@/components/ui/CmsImage";

interface ProductCardProps {
  product: CmsProduct;
  currencySymbol?: string;
}

export function ProductCard({ product, currencySymbol = "Rs." }: ProductCardProps) {
  const { openQuickView } = useStore();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);

  const visibleColors = (product.colors || []).slice(0, 6);
  const extraCount = Math.max(0, (product.colors || []).length - 6);
  const activeColor = product.colors?.[selectedColorIdx];
  const displayImageUrl = activeColor?.imageUrl || product.imageUrl;

  return (
    <article className="group flex min-w-0 flex-col rounded-md border border-border-subtle bg-white p-3 transition-all duration-200 hover:border-cobalt/50 hover:shadow-card-hover">
      {/* Strict 4:5 Real CMS Image Frame */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm bg-ice">
        <Link
          href={`/products/${product.slug}`}
          className="block h-full w-full"
          aria-label={`View ${product.title}`}
        >
          <CmsImage
            src={displayImageUrl}
            alt={
              activeColor
                ? `${product.title} - ${activeColor.name}`
                : product.imageAlt || product.title
            }
            fallbackLabel={product.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Top-left Micro-Badge */}
        {product.badge && (
          <span className="pointer-events-none absolute left-2 top-2 z-10 rounded-sm bg-navy-deep px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white shadow-sm">
            {product.badge}
          </span>
        )}

        {/* MOQ Pill */}
        <span className="pointer-events-none absolute right-2 top-2 z-10 rounded-sm bg-white/95 px-2 py-0.5 font-mono text-[10px] font-bold text-cobalt shadow-sm">
          MOQ {product.moq}
        </span>

        {/* Quick View / Add Button */}
        <button
          type="button"
          onClick={() => openQuickView(product, selectedColorIdx)}
          aria-label={`Quick select size for ${product.title}`}
          className="absolute bottom-2 right-2 z-10 inline-flex h-10 min-w-[40px] items-center justify-center rounded-sm bg-white/95 px-2.5 text-xs font-bold text-navy-deep shadow-sm ring-1 ring-border-subtle backdrop-blur-sm transition-all hover:bg-cobalt hover:text-white"
        >
          <Plus className="h-4 w-4 shrink-0 sm:mr-1" aria-hidden="true" />
          <span className="hidden sm:inline">Quick Add</span>
        </button>
      </div>

      {/* Interactive Color Swatches */}
      {visibleColors.length > 0 && (
        <div className="-ml-1.5 mt-2 flex min-w-0 flex-wrap items-center">
          {visibleColors.map((color, idx) => {
            const isSelected = idx === selectedColorIdx;
            return (
              <button
                key={color.name}
                type="button"
                onClick={() => setSelectedColorIdx(idx)}
                aria-label={`${product.title} in ${color.name}`}
                aria-pressed={isSelected}
                title={color.name}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
              >
                <span
                  className={`block h-5 w-5 rounded-full border border-black/20 transition-transform ${
                    isSelected ? "ring-2 ring-cobalt ring-offset-1" : ""
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              </button>
            );
          })}
          {extraCount > 0 && (
            <Link
              href={`/products/${product.slug}`}
              className="inline-flex min-h-[36px] items-center px-1.5 text-xs font-semibold text-text-secondary hover:text-cobalt"
            >
              +{extraCount}
            </Link>
          )}
        </div>
      )}

      {/* Metadata Stack */}
      <div className="mt-2 flex min-w-0 flex-1 flex-col justify-between space-y-1.5">
        <div>
          <p className="truncate font-mono text-[11px] font-semibold uppercase tracking-wide text-cobalt">
            {product.gsm} · {product.fabric}
          </p>

          <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] font-display text-sm font-bold leading-snug text-navy-deep">
            <Link href={`/products/${product.slug}`} className="hover:text-cobalt hover:underline">
              {product.title}
            </Link>
          </h3>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-2.5">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-[15px] font-bold tabular-nums text-navy-deep">
              {formatLkr(product.startingPriceLkr, currencySymbol)}
            </span>
            {product.compareAtPriceLkr && (
              <span className="font-mono text-xs tabular-nums text-text-muted line-through">
                {formatLkr(product.compareAtPriceLkr, currencySymbol)}
              </span>
            )}
          </div>
          <Link
            href={`/get-a-quote?product=${encodeURIComponent(product.slug)}`}
            className="text-xs font-bold text-cobalt hover:underline"
          >
            Quote →
          </Link>
        </div>
      </div>
    </article>
  );
}
