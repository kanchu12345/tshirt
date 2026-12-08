"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, MessageCircle, Ruler, Sparkles, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { CmsNavigation, CmsSiteSettings } from "@/lib/cms-types";
import { BrandLogo } from "@/components/layout/BrandLogo";

interface MobileNavDrawerProps {
  siteSettings: CmsSiteSettings;
  navigation: CmsNavigation;
}

export function MobileNavDrawer({ siteSettings, navigation }: MobileNavDrawerProps) {
  const { isMobileNavOpen, closeMobileNav, openSizeGuide } = useStore();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (!isMobileNavOpen) return null;

  const categories = (navigation.mainCategories || []).filter((c) => c.isVisible !== false);
  const utilityLinks = (navigation.utilityLinks || []).filter((u) => u.isVisible !== false);
  const ctaLabel = navigation.ctaButton?.label || siteSettings.headerCtaText;
  const ctaHref = navigation.ctaButton?.href || siteSettings.headerCtaHref;

  return (
    <div
      className="fixed inset-0 z-50 flex lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile Navigation"
    >
      <button
        type="button"
        aria-label="Close navigation menu"
        onClick={closeMobileNav}
        className="fixed inset-0 z-40 bg-navy-deep/65 backdrop-blur-[1px]"
      />

      <div className="relative z-50 flex h-dvh-screen w-[min(340px,88vw)] flex-col bg-white shadow-drawer">
        {/* Drawer Header */}
        <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-border-subtle bg-navy-deep px-4 text-white">
          <Link
            href="/"
            onClick={closeMobileNav}
            className="inline-flex min-w-0 shrink-0 items-center gap-2 font-display text-base font-extrabold tracking-tight text-white"
          >
            <BrandLogo
              siteSettings={siteSettings}
              surface="dark"
              imageClassName="h-10 w-auto shrink-0 object-contain"
            />
          </Link>
          <button
            type="button"
            onClick={closeMobileNav}
            aria-label="Close navigation menu"
            className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-white hover:bg-white/10"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <nav aria-label="Mobile Navigation" className="overscroll-contain flex-1 overflow-y-auto px-4 py-4">
          <p className="mb-2 px-2 text-xs font-bold uppercase tracking-wider text-text-muted">
            Categories
          </p>
          <ul className="space-y-1">
            {categories.map((cat) => {
              const hasSubs = Array.isArray(cat.subcategories) && cat.subcategories.length > 0;
              const isOpen = expandedId === cat.id;

              return (
                <li key={cat.id} className="rounded-sm border border-transparent hover:border-border-subtle">
                  <div className="flex items-center justify-between">
                    <Link
                      href={cat.href}
                      onClick={closeMobileNav}
                      className="flex min-h-[44px] flex-1 items-center px-2.5 py-2 text-sm font-bold text-navy-deep hover:text-cobalt"
                    >
                      {cat.label}
                    </Link>
                    {hasSubs && (
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : cat.id)}
                        aria-label={`Toggle ${cat.label} subcategories`}
                        aria-expanded={isOpen}
                        className="inline-flex h-11 w-11 items-center justify-center text-text-muted hover:text-cobalt"
                      >
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180 text-cobalt" : ""}`}
                          aria-hidden="true"
                        />
                      </button>
                    )}
                  </div>
                  {hasSubs && isOpen && (
                    <ul className="mb-2 ml-3 space-y-1 border-l-2 border-sky-accent/50 pl-3">
                      {cat.subcategories.map((sub) => (
                        <li key={sub.slug || sub.href}>
                          <Link
                            href={sub.href}
                            onClick={closeMobileNav}
                            className="flex min-h-[40px] items-center text-xs font-semibold text-text-secondary hover:text-cobalt"
                          >
                            {sub.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>

          {/* Quote CTA Card */}
          <Link
            href={ctaHref}
            onClick={closeMobileNav}
            className="mt-4 block rounded-md border-l-4 border-sky-accent bg-navy p-4 text-white transition-colors hover:bg-navy-deep"
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-accent">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{ctaLabel}</span>
            </div>
            <p className="mt-1 font-display text-sm font-bold text-white">
              Custom Printing & Bulk Uniforms
            </p>
            <p className="mt-0.5 text-xs text-silver">
              Screen print, DTF, embroidery & sublimation from {siteSettings.city}.
            </p>
          </Link>

          {/* Utility Links & Size Guide */}
          <div className="mt-4 space-y-1 border-t border-border-subtle pt-4">
            <button
              type="button"
              onClick={() => {
                closeMobileNav();
                openSizeGuide();
              }}
              className="flex min-h-[44px] w-full items-center gap-2.5 rounded-sm px-2.5 text-left text-sm font-semibold text-navy-deep hover:bg-ice"
            >
              <Ruler className="h-4 w-4 text-cobalt" aria-hidden="true" />
              <span>Size Guide (cm / in)</span>
            </button>

            <Link
              href="/shop"
              onClick={closeMobileNav}
              className="flex min-h-[44px] items-center rounded-sm px-2.5 text-sm font-semibold text-navy-deep hover:bg-ice"
            >
              Shop All Products
            </Link>

            {utilityLinks.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                onClick={closeMobileNav}
                className="flex min-h-[44px] items-center rounded-sm px-2.5 text-sm font-medium text-text-secondary hover:bg-ice hover:text-navy-deep"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>

        {/* Pinned Bottom WhatsApp CTA */}
        <div className="safe-bottom shrink-0 border-t border-border-subtle bg-ice p-4">
          <a
            href={navigation.mobileQuickCta?.href || siteSettings.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp flex min-h-[48px] w-full"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{navigation.mobileQuickCta?.label || `WhatsApp ${siteSettings.whatsapp}`}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
