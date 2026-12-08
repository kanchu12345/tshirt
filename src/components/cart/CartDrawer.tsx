"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { CmsSiteSettings } from "@/lib/cms-types";
import { buildWhatsAppUrl, formatLkr } from "@/lib/format";
import { CmsImage } from "@/components/ui/CmsImage";

interface CartDrawerProps {
  siteSettings: CmsSiteSettings;
}

export function CartDrawer({ siteSettings }: CartDrawerProps) {
  const { items, totalCount, subtotalLkr, isCartOpen, closeCart, updateQuantity, removeItem } =
    useStore();

  if (!isCartOpen) return null;

  const threshold = siteSettings.shipping?.freeThresholdLkr ?? 7500;
  const remaining = Math.max(0, threshold - subtotalLkr);
  const unlocked = subtotalLkr >= threshold;
  const progressPct = Math.min(100, Math.round((subtotalLkr / threshold) * 100));

  const whatsappSummary = items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.name} (${item.colorName} / ${item.size}) × ${item.quantity} — ${formatLkr(
          item.priceLkr * item.quantity,
          siteSettings.currencySymbol
        )}`
    )
    .join("\n");

  const whatsappHref = buildWhatsAppUrl(
    `Hi ${siteSettings.brandName}! I'd like to order:\n\n${whatsappSummary}\n\nSubtotal: ${formatLkr(
      subtotalLkr,
      siteSettings.currencySymbol
    )}\nPlease confirm availability & delivery.`,
    siteSettings.whatsappInternational
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <button
        type="button"
        aria-label="Close shopping bag"
        onClick={closeCart}
        className="fixed inset-0 z-40 bg-navy-deep/65 backdrop-blur-[1px]"
      />

      <div className="relative z-50 flex h-dvh-screen w-full max-w-[420px] flex-col bg-white shadow-drawer">
        {/* Header */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border-subtle bg-navy-deep px-4 text-white">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-sky-accent" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-white">
              Your Bag <span className="tabular-nums text-silver">({totalCount})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close shopping bag"
            className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-white hover:bg-white/10"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Free Delivery Progress Bar */}
        {subtotalLkr > 0 && (
          <div
            aria-live="polite"
            className="shrink-0 border-b border-border-subtle bg-ice px-4 py-3"
          >
            <div className="flex items-center gap-2 text-xs font-medium text-navy-deep">
              {unlocked && (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-status-success" aria-hidden="true" />
              )}
              <p className="tabular-nums">
                {unlocked ? (
                  <span className="font-semibold text-status-success">
                    Free islandwide delivery unlocked!
                  </span>
                ) : (
                  <>
                    Add{" "}
                    <span className="font-bold">
                      {formatLkr(remaining, siteSettings.currencySymbol)}
                    </span>{" "}
                    more for <span className="font-semibold">free islandwide delivery</span>
                  </>
                )}
              </p>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-border-subtle">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  unlocked ? "bg-status-success" : "bg-cobalt"
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Line Items or Empty State */}
        <div className="overscroll-contain flex-1 overflow-y-auto px-4 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-ice text-cobalt">
                <ShoppingBag className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-navy-deep">
                Your bag is empty
              </h3>
              <p className="mt-1 max-w-xs text-sm text-text-secondary">
                Browse our ready-to-wear apparel or request a custom printing quotation.
              </p>
              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <Link href="/shop" onClick={closeCart} className="btn-primary px-5">
                  Browse Catalog
                </Link>
                <Link
                  href="/get-a-quote"
                  onClick={closeCart}
                  className="btn-outline-navy px-5"
                >
                  Get a Quote
                </Link>
              </div>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.key}
                  className="flex gap-3 rounded-md border border-border-subtle bg-white p-3"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeCart}
                    className="h-20 w-16 shrink-0 overflow-hidden rounded-sm bg-ice"
                  >
                    <CmsImage
                      src={item.imageUrl}
                      alt={item.imageAlt || item.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeCart}
                        className="line-clamp-2 text-sm font-semibold text-navy-deep hover:text-cobalt hover:underline"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`Remove ${item.name} from bag`}
                        className="-mr-2 -mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm text-text-muted hover:bg-ice hover:text-status-error"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <p className="mt-0.5 text-xs text-text-secondary">
                      {item.colorName} · Size {item.size}
                    </p>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-sm border border-border-subtle bg-ice">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          aria-label={`Decrease quantity for ${item.name}`}
                          className="inline-flex h-10 w-10 items-center justify-center text-navy-deep hover:bg-white"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-[28px] text-center font-mono text-sm font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          aria-label={`Increase quantity for ${item.name}`}
                          className="inline-flex h-10 w-10 items-center justify-center text-navy-deep hover:bg-white"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <p className="font-mono text-sm font-bold tabular-nums text-navy-deep">
                        {formatLkr(item.priceLkr * item.quantity, siteSettings.currencySymbol)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Pinned Bottom Summary */}
        {items.length > 0 && (
          <div className="safe-bottom shrink-0 border-t border-border-subtle bg-ice px-4 pt-4 shadow-sticky">
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-secondary">Subtotal</span>
              <span className="font-mono text-base font-bold tabular-nums text-navy-deep">
                {formatLkr(subtotalLkr, siteSettings.currencySymbol)}
              </span>
            </div>
            <p className="mt-1 text-xs text-text-secondary">
              {unlocked
                ? "Free Islandwide Delivery applied at checkout."
                : "Delivery calculated at checkout (Colombo & Islandwide)."}
            </p>

            <div className="mt-3 grid grid-cols-1 gap-2">
              <Link
                href="/checkout"
                onClick={closeCart}
                className="btn-primary flex min-h-[48px] w-full"
              >
                Proceed to Checkout
              </Link>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp flex min-h-[44px] w-full"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Order via WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
