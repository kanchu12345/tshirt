"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatLkr } from "@/lib/format";
import type { CmsNavigation, CmsSiteSettings } from "@/lib/cms-types";
import { BrandLogo } from "@/components/layout/BrandLogo";

interface SiteHeaderProps {
  siteSettings: CmsSiteSettings;
  navigation: CmsNavigation;
}

export function SiteHeader({ siteSettings, navigation }: SiteHeaderProps) {
  const { totalCount, subtotalLkr, openCart, openMobileNav } = useStore();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const router = useRouter();

  const visibleCategories = (navigation.mainCategories || []).filter(
    (c) => c.isVisible !== false
  );

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdownId(null);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    if (trimmed) {
      router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/shop");
    }
  };

  const ctaLabel = navigation.ctaButton?.label || siteSettings.headerCtaText;
  const ctaHref = navigation.ctaButton?.href || siteSettings.headerCtaHref;

  return (
    <header
      className={`sticky top-0 z-40 border-b border-border-subtle bg-white transition-shadow ${
        scrolled ? "shadow-sticky" : ""
      }`}
    >
      <div className="container-page flex h-[60px] items-center justify-between gap-2 lg:h-[72px]">
        {/* Left: Mobile Menu Toggle + Brand Logo */}
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={openMobileNav}
            aria-label="Open navigation menu"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm text-navy-deep transition-colors hover:bg-ice lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <Link
            href="/"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2.5 font-display text-base font-extrabold tracking-tight text-navy-deep sm:text-lg"
          >
            <BrandLogo
              siteSettings={siteSettings}
              surface="light"
              imageClassName="h-10 w-auto shrink-0 sm:h-12 object-contain"
            />
          </Link>
        </div>

        {/* Center: Desktop 7-Category Dropdown Navigation */}
        <nav
          ref={navRef}
          aria-label="Primary Categories"
          className="hidden items-center gap-0.5 lg:flex"
        >
          {visibleCategories.map((cat) => {
            const hasSubs = Array.isArray(cat.subcategories) && cat.subcategories.length > 0;
            const isOpen = openDropdownId === cat.id;

            return (
              <div
                key={cat.id}
                className="relative"
                onMouseEnter={() => hasSubs && setOpenDropdownId(cat.id)}
                onMouseLeave={() => hasSubs && setOpenDropdownId(null)}
              >
                <div className="flex items-center">
                  <Link
                    href={cat.href}
                    onClick={() => setOpenDropdownId(null)}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-sm px-2.5 py-2 font-display text-[13px] font-bold text-navy-deep transition-colors hover:bg-ice hover:text-cobalt xl:px-3"
                  >
                    <span className="whitespace-nowrap">{cat.label}</span>
                    {hasSubs && (
                      <ChevronDown
                        className={`h-3.5 w-3.5 text-text-muted transition-transform ${
                          isOpen ? "rotate-180 text-cobalt" : ""
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                </div>

                {hasSubs && isOpen && (
                  <div className="absolute left-0 top-full z-50 w-60 rounded-b-md border border-border-subtle border-t-[3px] border-t-cobalt bg-white p-2 shadow-drawer">
                    <Link
                      href={cat.href}
                      onClick={() => setOpenDropdownId(null)}
                      className="flex min-h-[38px] items-center justify-between rounded-sm px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-cobalt hover:bg-ice"
                    >
                      <span>All {cat.label}</span>
                    </Link>
                    <div className="my-1 border-t border-border-subtle" />
                    <ul className="space-y-0.5">
                      {cat.subcategories.map((sub) => (
                        <li key={sub.slug || sub.href}>
                          <Link
                            href={sub.href}
                            onClick={() => setOpenDropdownId(null)}
                            className="flex min-h-[38px] items-center gap-2 rounded-sm px-3 py-1.5 text-sm font-medium text-text-secondary transition-colors hover:bg-ice hover:text-navy-deep"
                          >
                            <span
                              className="h-1.5 w-1.5 shrink-0 rounded-full bg-sky-accent"
                              aria-hidden="true"
                            />
                            <span>{sub.label}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Right: Search, Cart Bag, Primary Quote CTA */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label={searchOpen ? "Close search bar" : "Search products"}
            aria-expanded={searchOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-navy-deep transition-colors hover:bg-ice hover:text-cobalt"
          >
            {searchOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Search className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Open shopping bag (${totalCount} items)`}
            className="relative inline-flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-sm border border-border-subtle bg-ice px-2.5 text-sm font-semibold text-navy-deep transition-colors hover:border-cobalt hover:bg-white"
          >
            <ShoppingBag className="h-4 w-4 shrink-0 text-cobalt" aria-hidden="true" />
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-cobalt px-1.5 font-mono text-[11px] font-bold tabular-nums text-white">
              {totalCount}
            </span>
            {subtotalLkr > 0 && (
              <span className="hidden border-l border-border-subtle pl-2 font-mono text-xs tabular-nums text-navy-deep xl:inline">
                {formatLkr(subtotalLkr, siteSettings.currencySymbol)}
              </span>
            )}
          </button>

          {ctaLabel && ctaHref && (
            <Link
              href={ctaHref}
              className="btn-primary hidden whitespace-nowrap px-4 text-xs uppercase tracking-wider sm:inline-flex"
            >
              {ctaLabel}
            </Link>
          )}
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-border-subtle bg-ice py-3">
          <form onSubmit={handleSearchSubmit} className="container-page flex items-center gap-2">
            <label htmlFor="header-search-input" className="sr-only">
              Search products
            </label>
            <input
              ref={searchInputRef}
              id="header-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search T-shirts, polo shirts, hoodies, caps, uniforms..."
              className="h-11 min-w-0 flex-1 rounded-sm border border-border-subtle bg-white px-3 text-base text-navy-deep placeholder:text-text-muted focus:border-cobalt focus:outline-none"
            />
            <button type="submit" className="btn-primary h-11 shrink-0 px-5">
              Search
            </button>
          </form>
        </div>
      )}
    </header>
  );
}
