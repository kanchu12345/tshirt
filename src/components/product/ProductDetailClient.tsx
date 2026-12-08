"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, MessageCircle, Minus, Plus, RefreshCw, Ruler, Truck } from "lucide-react";
import type { CmsProduct, CmsSiteSettings } from "@/lib/cms-types";
import { buildWhatsAppUrl, formatLkr } from "@/lib/format";
import { useStore } from "@/context/StoreContext";
import { SizePillSelector } from "@/components/ui/SizePillSelector";
import { CmsImage } from "@/components/ui/CmsImage";

interface ProductDetailClientProps {
  product: CmsProduct;
  siteSettings: CmsSiteSettings;
}

export function ProductDetailClient({ product, siteSettings }: ProductDetailClientProps) {
  const { addToCart, openCart, openSizeGuide } = useStore();
  const galleryList = useMemo(() => {
    const colorImgs = (product.colors || [])
      .map((c) => c.imageUrl)
      .filter((u): u is string => Boolean(u));
    const imgs = [product.imageUrl, ...colorImgs, ...(product.galleryImages || [])].filter(
      Boolean
    );
    return Array.from(new Set(imgs));
  }, [product.imageUrl, product.colors, product.galleryImages]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(
    (product.sizes || []).includes("M") ? "M" : product.sizes?.[0] ?? null
  );
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [activeTab, setActiveTab] = useState<"description" | "print" | "delivery">("description");

  const inlineAddBtnRef = useRef<HTMLButtonElement | null>(null);
  const sizeSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = inlineAddBtnRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const activeColor = product.colors?.[selectedColorIdx] ?? product.colors?.[0];
  const activeImage = galleryList[activeImageIdx] || activeColor?.imageUrl || product.imageUrl;

  const handleSelectColor = (idx: number) => {
    setSelectedColorIdx(idx);
    const colorImg = product.colors?.[idx]?.imageUrl;
    if (colorImg) {
      const gIdx = galleryList.indexOf(colorImg);
      if (gIdx !== -1) {
        setActiveImageIdx(gIdx);
      }
    }
  };

  const handleAddToBag = () => {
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
      quantity,
      imageUrl: activeColor?.imageUrl || product.imageUrl,
      imageAlt: product.imageAlt,
    });
    openCart();
  };

  const whatsappUrl = buildWhatsAppUrl(
    `Hi ${siteSettings.brandName}! I'm interested in *${product.title}* in Size *${
      selectedSize ?? "M"
    }*, Colour *${activeColor?.name || "Standard"}* × ${quantity} (${formatLkr(
      product.startingPriceLkr * quantity,
      siteSettings.currencySymbol
    )}).`,
    siteSettings.whatsappInternational
  );

  return (
    <div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        {/* Left: Real CMS Product Image Gallery */}
        <div className="min-w-0 space-y-3">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-md border border-border-subtle bg-ice">
            <CmsImage
              src={activeImage}
              alt={product.imageAlt || product.title}
              fallbackLabel={product.title}
              className="h-full w-full object-cover"
            />
            {product.badge && (
              <span className="absolute left-3 top-3 z-10 rounded-sm bg-navy-deep px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-white">
                {product.badge}
              </span>
            )}
          </div>

          {galleryList.length > 1 && (
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
              {galleryList.map((imgUrl, idx) => {
                const active = idx === activeImageIdx;
                return (
                  <button
                    key={imgUrl}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`View image ${idx + 1} of ${product.title}`}
                    className={`aspect-[4/5] overflow-hidden rounded-sm border bg-ice transition-all ${
                      active
                        ? "border-2 border-cobalt ring-1 ring-cobalt"
                        : "border-border-subtle opacity-80 hover:opacity-100"
                    }`}
                  >
                    <CmsImage
                      src={imgUrl}
                      alt={`${product.title} thumbnail ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Buy Box & tshirt.lk Spec Table */}
        <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-sm bg-ice px-2.5 py-1 font-mono text-xs font-bold text-cobalt">
              {product.gsm}
            </span>
            <span className="rounded-sm bg-ice px-2.5 py-1 font-mono text-xs font-bold text-navy-deep">
              MOQ {product.moq} pcs
            </span>
            {product.sku && (
              <span className="font-mono text-xs text-text-muted">SKU: {product.sku}</span>
            )}
          </div>

          <h1 className="text-h1 mt-3 text-navy-deep">{product.title}</h1>

          <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
            <span className="font-mono text-2xl font-extrabold tabular-nums text-navy-deep">
              {formatLkr(product.startingPriceLkr, siteSettings.currencySymbol)}
            </span>
            {product.compareAtPriceLkr && (
              <span className="font-mono text-base tabular-nums text-text-muted line-through">
                {formatLkr(product.compareAtPriceLkr, siteSettings.currencySymbol)}
              </span>
            )}
            <span className="rounded-sm bg-ice px-2 py-0.5 text-xs font-semibold text-status-success">
              Bulk Tiers Available (50+ / 100+ / 500+)
            </span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-text-secondary sm:text-base">
            {product.shortDescription}
          </p>

          {/* tshirt.lk-style Specification Table */}
          <div className="mt-5 overflow-hidden rounded-md border border-border-subtle bg-white">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <tbody className="divide-y divide-border-subtle">
                <tr>
                  <th className="w-1/3 bg-ice px-3.5 py-2.5 font-semibold text-navy-deep">
                    Fabric
                  </th>
                  <td className="px-3.5 py-2.5 text-text-secondary">{product.fabric}</td>
                </tr>
                <tr>
                  <th className="bg-ice px-3.5 py-2.5 font-semibold text-navy-deep">
                    Thickness / GSM
                  </th>
                  <td className="px-3.5 py-2.5 font-mono font-semibold text-navy-deep">
                    {product.gsm}
                  </td>
                </tr>
                {product.fit && (
                  <tr>
                    <th className="bg-ice px-3.5 py-2.5 font-semibold text-navy-deep">Fit</th>
                    <td className="px-3.5 py-2.5 text-text-secondary">{product.fit}</td>
                  </tr>
                )}
                <tr>
                  <th className="bg-ice px-3.5 py-2.5 font-semibold text-navy-deep">
                    Custom MOQ
                  </th>
                  <td className="px-3.5 py-2.5 font-mono text-text-secondary">
                    {product.moq} pieces
                  </td>
                </tr>
                <tr>
                  <th className="bg-ice px-3.5 py-2.5 font-semibold text-navy-deep">
                    Print / Logo Options
                  </th>
                  <td className="px-3.5 py-2.5 text-text-secondary">
                    {(product.printMethods || []).join(", ") || "Custom Branding"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Color Swatches */}
          {product.colors && product.colors.length > 0 && (
            <div className="mt-5">
              <p className="text-sm font-semibold text-navy-deep">
                Colour:{" "}
                <span className="font-normal text-text-secondary">
                  {activeColor?.name}
                </span>
              </p>
              <div className="-ml-2 mt-1.5 flex flex-wrap items-center">
                {product.colors.map((color, idx) => {
                  const active = idx === selectedColorIdx;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => handleSelectColor(idx)}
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
          <div ref={sizeSectionRef} className="mt-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-semibold text-navy-deep">
                Select Size ({selectedSize ?? "Choose"})
              </span>
              <button
                type="button"
                onClick={() => openSizeGuide()}
                className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-bold text-cobalt underline underline-offset-4"
              >
                <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Size Guide (cm / in)</span>
              </button>
            </div>

            <SizePillSelector
              availableSizes={product.sizes || []}
              selectedSize={selectedSize}
              onSelect={(s) => {
                setSelectedSize(s);
                setSizeError(false);
              }}
              hasError={sizeError}
            />
          </div>

          {/* Quantity + Action Buttons */}
          <div className="mt-5 space-y-2.5">
            <div className="flex items-stretch gap-3">
              <div className="inline-flex items-center rounded-sm border border-border-subtle bg-ice">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="inline-flex h-12 w-11 items-center justify-center text-navy-deep hover:bg-white"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="min-w-[36px] text-center font-mono text-sm font-bold tabular-nums text-navy-deep">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(500, q + 1))}
                  aria-label="Increase quantity"
                  className="inline-flex h-12 w-11 items-center justify-center text-navy-deep hover:bg-white"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <button
                ref={inlineAddBtnRef}
                type="button"
                onClick={handleAddToBag}
                className="btn-primary min-h-[48px] flex-1"
              >
                Add to Bag ·{" "}
                {formatLkr(product.startingPriceLkr * quantity, siteSettings.currencySymbol)}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Link
                href={`/get-a-quote?product=${encodeURIComponent(product.slug)}`}
                className="btn-outline-navy min-h-[44px] text-xs sm:text-sm"
              >
                Request Bulk Quote
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp min-h-[44px] text-xs sm:text-sm"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Order on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Delivery Micro-Cards */}
          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="rounded-md border border-border-subtle bg-ice p-3 text-xs">
              <p className="flex items-center gap-1.5 font-bold text-navy-deep">
                <Truck className="h-4 w-4 text-cobalt" aria-hidden="true" />
                <span>Islandwide Delivery</span>
              </p>
              <p className="mt-1 text-text-secondary">
                Colombo {siteSettings.shipping.colomboTimeline} (
                {formatLkr(siteSettings.shipping.colomboFeeLkr, siteSettings.currencySymbol)}) ·
                Outstation {siteSettings.shipping.outstationTimeline}
              </p>
            </div>
            <div className="rounded-md border border-border-subtle bg-ice p-3 text-xs">
              <p className="flex items-center gap-1.5 font-bold text-navy-deep">
                <RefreshCw className="h-4 w-4 text-status-success" aria-hidden="true" />
                <span>Homagama Workshop Pickup</span>
              </p>
              <p className="mt-1 text-text-secondary">{siteSettings.pickupNote}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Below-fold Specification Tabs */}
      <div className="mt-12 rounded-md border border-border-subtle bg-white p-5 sm:p-6">
        <div className="flex flex-wrap gap-2 border-b border-border-subtle pb-4">
          {[
            { id: "description", label: "Description & Fabric" },
            { id: "print", label: "Branding & Bulk Specs" },
            { id: "delivery", label: "Delivery & Payment" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`min-h-[40px] rounded-sm px-4 text-xs font-bold uppercase tracking-wider transition-colors sm:text-sm ${
                activeTab === tab.id
                  ? "bg-cobalt text-white"
                  : "bg-ice text-navy-deep hover:bg-border-subtle"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-5 text-sm leading-relaxed text-text-secondary">
          {activeTab === "description" && (
            <div className="space-y-3">
              <p>{product.description}</p>
              <ul className="space-y-1.5 pt-2">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-status-success" aria-hidden="true" />
                  <span>Material: {product.fabric} ({product.gsm})</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-status-success" aria-hidden="true" />
                  <span>Available Sizes: {(product.sizes || []).join(", ")}</span>
                </li>
              </ul>
            </div>
          )}
          {activeTab === "print" && (
            <div className="space-y-2">
              <p>
                Supported decoration methods:{" "}
                <strong className="text-navy-deep">
                  {(product.printMethods || []).join(", ")}
                </strong>
                .
              </p>
              <p>
                Minimum custom branding quantity is{" "}
                <strong className="text-navy-deep">{product.moq} pieces</strong> (mixed sizes
                XS–XXL allowed). Volume discounts apply automatically at 50+, 100+, 250+, and
                500+ units.
              </p>
            </div>
          )}
          {activeTab === "delivery" && (
            <div className="space-y-2">
              <p>
                Colombo delivery: {siteSettings.shipping.colomboTimeline} (
                {formatLkr(siteSettings.shipping.colomboFeeLkr, siteSettings.currencySymbol)}).
                Outstation delivery: {siteSettings.shipping.outstationTimeline} (
                {formatLkr(siteSettings.shipping.outstationFeeLkr, siteSettings.currencySymbol)}).
                Free Colombo delivery over{" "}
                {formatLkr(siteSettings.shipping.freeThresholdLkr, siteSettings.currencySymbol)}.
              </p>
              <p>{siteSettings.shipping.internationalNote}</p>
            </div>
          )}
        </div>
      </div>

      {/* Sticky Mobile Action Bar */}
      {showStickyBar && (
        <div className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-border-subtle bg-white/95 px-4 pt-3 shadow-sticky backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                sizeSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
              }
              className="btn-outline-navy min-h-[44px] shrink-0 px-3 text-xs"
            >
              {selectedSize ? `Size: ${selectedSize}` : "Pick Size"}
            </button>
            <button
              type="button"
              onClick={handleAddToBag}
              className="btn-primary min-h-[44px] flex-1 text-xs"
            >
              Add to Bag ·{" "}
              {formatLkr(product.startingPriceLkr * quantity, siteSettings.currencySymbol)}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
