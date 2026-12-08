"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import type { CmsSnapshot } from "@/lib/cms-types";
import { buildWhatsAppUrl, isValidSriLankaMobile } from "@/lib/format";
import { ProductCard } from "@/components/product/ProductCard";
import { CmsImage } from "@/components/ui/CmsImage";

interface HomeClientProps {
  cms: CmsSnapshot;
}

function renderPillarIcon(iconName: string) {
  switch (iconName?.toLowerCase()) {
    case "truck":
      return <Truck className="h-6 w-6 text-sky-accent" aria-hidden="true" />;
    case "award":
      return <Award className="h-6 w-6 text-sky-accent" aria-hidden="true" />;
    case "phone":
      return <Phone className="h-6 w-6 text-sky-accent" aria-hidden="true" />;
    case "sparkles":
      return <Sparkles className="h-6 w-6 text-sky-accent" aria-hidden="true" />;
    default:
      return <ShieldCheck className="h-6 w-6 text-sky-accent" aria-hidden="true" />;
  }
}

export function HomeClient({ cms }: HomeClientProps) {
  const {
    siteSettings,
    heroSlides,
    mobilePromoCards,
    homeSections,
    categories,
    products,
    clientLogos,
    testimonials,
    faqs,
  } = cms;

  const visibleSlides = (heroSlides || [])
    .filter((s) => s.isVisible !== false)
    .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));

  const visibleMobileCards = (mobilePromoCards || [])
    .filter((c) => c.isVisible !== false)
    .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));

  const visibleCategories = (categories || [])
    .filter((c) => c.isVisible !== false)
    .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));

  const visibleProducts = (products || []).filter((p) => p.isVisible !== false);
  const featuredProducts = visibleProducts.filter((p) => p.featured);
  const showcaseProducts =
    featuredProducts.length > 0 ? featuredProducts.slice(0, 8) : visibleProducts.slice(0, 8);

  const sortedClients = [...(clientLogos || [])].sort(
    (a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999)
  );
  const sortedTestimonials = [...(testimonials || [])]
    .filter((t) => t.featured !== false)
    .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));

  const homeFaqs = [...(faqs || [])]
    .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999))
    .slice(0, 6);

  const [slideIdx, setSlideIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Quick Quote Form on Home
  const [qName, setQName] = useState("");
  const [qPhone, setQPhone] = useState("");
  const [qCategory, setQCategory] = useState(visibleCategories[0]?.name || "T-Shirts");
  const [qQty, setQQty] = useState("50");
  const [qMethod, setQMethod] = useState("Screen Printing");
  const [qMessage, setQMessage] = useState("");
  const [qError, setQError] = useState("");
  const [qSubmitting, setQSubmitting] = useState(false);
  const [qSuccessRef, setQSuccessRef] = useState<{
    referenceNumber: string;
    whatsappSummaryUrl: string;
  } | null>(null);

  useEffect(() => {
    if (visibleSlides.length <= 1 || heroPaused) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % visibleSlides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [visibleSlides.length, heroPaused]);

  const activeSlide = visibleSlides[slideIdx % Math.max(1, visibleSlides.length)];

  const handleQuickQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    setQError("");
    if (!qName.trim()) {
      setQError("Please enter your name or company.");
      return;
    }
    if (!isValidSriLankaMobile(qPhone)) {
      setQError(`Enter a valid Sri Lankan mobile number (e.g. ${siteSettings.whatsapp}).`);
      return;
    }

    setQSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "quote",
          name: qName.trim(),
          phone: qPhone.trim(),
          category: qCategory,
          garmentStyle: qCategory,
          printMethod: qMethod,
          quantity: Number(qQty) || 50,
          message:
            qMessage.trim() || `Home quote request for ${qQty} × ${qCategory} (${qMethod})`,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setQError(json?.error?.message || "Could not submit request. Please try again.");
      } else {
        setQSuccessRef({
          referenceNumber: json.data.referenceNumber,
          whatsappSummaryUrl: json.data.whatsappSummaryUrl,
        });
      }
    } catch {
      setQError("Network error while sending request. Please try WhatsApp.");
    } finally {
      setQSubmitting(false);
    }
  };

  return (
    <div className="overflow-x-clip">
      {/* 1A. Desktop Hero Slider Carousel (>=1024px) */}
      {activeSlide && (
        <section
          aria-label="Featured Highlights"
          onMouseEnter={() => setHeroPaused(true)}
          onMouseLeave={() => setHeroPaused(false)}
          className="dark-surface relative hidden h-[560px] w-full overflow-hidden bg-navy-deep lg:block xl:h-[600px]"
        >
          {/* Background Slide Image */}
          <div className="absolute inset-0">
            <CmsImage
              src={activeSlide.imageUrl}
              alt={activeSlide.imageAlt || activeSlide.title}
              className="h-full w-full object-cover transition-opacity duration-500"
            />
            <div className="bb-hero-overlay absolute inset-0" />
          </div>

          <div className="container-page relative z-10 flex h-full flex-col justify-center">
            <div className="max-w-2xl">
              {activeSlide.eyebrow && (
                <span className="bb-eyebrow-dark inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-wider">
                  <span className="h-1.5 w-1.5 rounded-full bg-sky-accent" aria-hidden="true" />
                  <span>{activeSlide.eyebrow}</span>
                </span>
              )}

              <h1 className="text-hero mt-4 text-white">{activeSlide.title}</h1>

              <p className="text-body-lg mt-4 max-w-xl text-[#E2E8F0]">
                {activeSlide.subtitle}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href={activeSlide.ctaHref} className="btn-white min-h-[48px] px-6">
                  <span>{activeSlide.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                {activeSlide.secondaryCtaLabel && activeSlide.secondaryCtaHref && (
                  <Link
                    href={activeSlide.secondaryCtaHref}
                    className="btn-ghost-light min-h-[48px] px-6"
                  >
                    <span>{activeSlide.secondaryCtaLabel}</span>
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Prev / Next Controls & Dots */}
          {visibleSlides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setSlideIdx((prev) => (prev - 1 + visibleSlides.length) % visibleSlides.length)
                }
                aria-label="Previous slide"
                className="absolute left-4 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-silver/30 bg-navy-deep/70 text-white backdrop-blur-sm transition-colors hover:border-sky-accent hover:bg-cobalt"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setSlideIdx((prev) => (prev + 1) % visibleSlides.length)}
                aria-label="Next slide"
                className="absolute right-4 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-silver/30 bg-navy-deep/70 text-white backdrop-blur-sm transition-colors hover:border-sky-accent hover:bg-cobalt"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
                {visibleSlides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    aria-label={`Go to slide ${idx + 1}: ${s.title}`}
                    aria-current={idx === slideIdx}
                    className={`h-2.5 rounded-full transition-all ${
                      idx === slideIdx
                        ? "w-8 bg-sky-accent"
                        : "w-2.5 bg-silver/50 hover:bg-white"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      )}

      {/* 1B. Mobile Hero & Promo Cards (<1024px) */}
      <section className="dark-surface bg-navy-deep pb-8 pt-6 text-white lg:hidden">
        <div className="container-page">
          {activeSlide && (
            <div className="mb-5">
              <span className="bb-eyebrow-dark inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider">
                {activeSlide.eyebrow || siteSettings.city}
              </span>
              <h2 className="text-h1 mt-3 text-white">{activeSlide.title}</h2>
              <p className="mt-2 text-sm text-[#E2E8F0]">{activeSlide.subtitle}</p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link href={activeSlide.ctaHref} className="btn-white min-h-[44px] px-4 text-xs">
                  <span>{activeSlide.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                {activeSlide.secondaryCtaLabel && activeSlide.secondaryCtaHref && (
                  <Link
                    href={activeSlide.secondaryCtaHref}
                    className="btn-ghost-light min-h-[44px] px-4 text-xs"
                  >
                    {activeSlide.secondaryCtaLabel}
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* 3 Promo Cards */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {visibleMobileCards.map((card) => (
              <Link
                key={card.id}
                href={card.ctaHref}
                className="group relative flex min-h-[156px] flex-col justify-end overflow-hidden rounded-md border border-silver/25 bg-navy p-4"
              >
                <div className="absolute inset-0">
                  <CmsImage
                    src={card.imageUrl}
                    alt={card.imageAlt || card.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/75 to-navy-deep/25" />
                </div>
                <div className="relative z-10">
                  {card.eyebrow && (
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-sky-accent">
                      {card.eyebrow}
                    </span>
                  )}
                  <h3 className="font-display text-base font-bold text-white">{card.title}</h3>
                  <p className="mt-0.5 text-xs text-silver">{card.subtitle}</p>
                  <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-sky-accent">
                    <span>{card.ctaLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Welcome / Company Intro Split */}
      {homeSections.welcomeAbout?.isVisible !== false && (
        <section className="bg-white py-14 lg:py-20">
          <div className="container-page">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-10">
              {/* Left Dual Overlapping Images with Business Bay Dot Grid */}
              <div className="relative mx-auto w-full max-w-lg pb-8 pr-6 lg:mx-0">
                <div
                  className="bb-dot-grid absolute -left-3 -top-3 h-32 w-32 rounded-sm opacity-75"
                  aria-hidden="true"
                />
                <div
                  className="absolute bottom-2 right-0 h-32 w-32 rounded-sm bg-cobalt"
                  aria-hidden="true"
                />

                <div className="relative z-10 aspect-[4/3] overflow-hidden rounded-md border border-border-subtle bg-ice shadow-card">
                  <CmsImage
                    src={homeSections.welcomeAbout.primaryImageUrl}
                    alt={homeSections.welcomeAbout.primaryImageAlt}
                    className="h-full w-full object-cover"
                  />
                </div>

                {homeSections.welcomeAbout.secondaryImageUrl && (
                  <div className="relative z-20 -mt-16 ml-auto mr-2 aspect-[4/3] w-3/5 overflow-hidden rounded-md border-4 border-white bg-ice shadow-pillar">
                    <CmsImage
                      src={homeSections.welcomeAbout.secondaryImageUrl}
                      alt={homeSections.welcomeAbout.secondaryImageAlt}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
              </div>

              {/* Right Overlapping Brand Navy Card */}
              <div className="dark-surface rounded-md border-l-4 border-sky-accent bg-navy p-6 text-white shadow-pillar lg:-ml-6 lg:p-10">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-sky-accent">
                  {homeSections.welcomeAbout.eyebrow}
                </p>
                <h2 className="text-h2 mt-2 text-white">{homeSections.welcomeAbout.heading}</h2>
                <p className="mt-2 font-display text-sm font-semibold text-sky-accent sm:text-base">
                  {homeSections.welcomeAbout.subheading}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[#E2E8F0] sm:text-base">
                  {homeSections.welcomeAbout.body}
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href={homeSections.welcomeAbout.ctaHref} className="btn-white px-6">
                    <span>{homeSections.welcomeAbout.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                  <Link href="/get-a-quote" className="btn-ghost-light px-5">
                    <span>Get a Quote</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2B. Shop by Category Grid */}
      {homeSections.categoriesHeading?.isVisible !== false && visibleCategories.length > 0 && (
        <section className="border-t border-border-subtle bg-white py-12 lg:py-16">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-cobalt">
                  {homeSections.categoriesHeading.eyebrow}
                </p>
                <h2 className="text-h2 mt-1 text-navy-deep">
                  {homeSections.categoriesHeading.heading}
                </h2>
                {homeSections.categoriesHeading.subtitle && (
                  <p className="mt-2 text-sm text-text-secondary">
                    {homeSections.categoriesHeading.subtitle}
                  </p>
                )}
              </div>
              <Link href="/shop" className="btn-outline-navy px-4 text-xs sm:text-sm">
                <span>View Full Catalog</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5">
              {visibleCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/shop/${cat.slug}`}
                  className="group flex flex-col overflow-hidden rounded-md border border-border-subtle bg-white transition-all hover:border-cobalt hover:shadow-card-hover"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-ice">
                    <CmsImage
                      src={cat.imageUrl}
                      alt={cat.imageAlt || cat.name}
                      fallbackLabel={cat.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-3.5">
                    <div>
                      <h3 className="font-display text-sm font-bold text-navy-deep group-hover:text-cobalt sm:text-base">
                        {cat.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-text-secondary">
                        {cat.description}
                      </p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-cobalt">
                      <span>Explore</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. Latest Featured Products */}
      {homeSections.featuredProducts?.isVisible !== false && showcaseProducts.length > 0 && (
        <section className="border-t border-border-subtle bg-ice py-14 lg:py-20">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-cobalt">
                  {homeSections.featuredProducts.eyebrow}
                </p>
                <h2 className="text-h2 mt-1 text-navy-deep">
                  {homeSections.featuredProducts.heading}
                </h2>
                {homeSections.featuredProducts.subtitle && (
                  <p className="mt-2 text-sm text-text-secondary sm:text-base">
                    {homeSections.featuredProducts.subtitle}
                  </p>
                )}
              </div>
              {homeSections.featuredProducts.ctaLabel && (
                <Link
                  href={homeSections.featuredProducts.ctaHref || "/shop"}
                  className="btn-primary px-5"
                >
                  <span>{homeSections.featuredProducts.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              )}
            </div>

            {/* Mobile horizontal snap carousel / Desktop 4-col grid */}
            <div className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:pb-0">
              {showcaseProducts.map((product) => (
                <div
                  key={product.id}
                  className="w-[74vw] max-w-[290px] shrink-0 snap-start lg:w-auto lg:max-w-none"
                >
                  <ProductCard
                    product={product}
                    currencySymbol={siteSettings.currencySymbol}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. 3 Trust Pillars */}
      {homeSections.trustPillars?.isVisible !== false && (
        <section className="bg-white py-12 lg:py-16">
          <div className="container-page">
            <div className="text-center">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-cobalt">
                {homeSections.trustPillars.eyebrow}
              </p>
              <h2 className="text-h2 mt-1 text-navy-deep">
                {homeSections.trustPillars.heading}
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {(homeSections.trustPillars.items || []).map((pillar) => (
                <div
                  key={pillar.id}
                  className="bb-pillar-card dark-surface flex flex-col justify-between rounded-md p-6 text-white"
                >
                  <div>
                    <div
                      className="inline-flex h-12 w-12 items-center justify-center rounded-md"
                      style={{ backgroundColor: "rgba(86, 180, 249, 0.14)" }}
                    >
                      {renderPillarIcon(pillar.icon)}
                    </div>
                    <h3 className="text-h3 mt-4 text-white">{pillar.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#E2E8F0]">
                      {pillar.description}
                    </p>
                  </div>
                  {pillar.icon === "phone" && (
                    <div className="mt-5 flex flex-wrap gap-2 border-t border-silver/20 pt-4">
                      <a
                        href={`tel:${siteSettings.phone.replace(/[^\d+]/g, "")}`}
                        className="font-mono text-xs font-bold text-sky-accent hover:underline"
                      >
                        {siteSettings.phone}
                      </a>
                      <span className="text-silver">·</span>
                      <a
                        href={siteSettings.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-xs font-bold text-accent-whatsapp hover:underline"
                      >
                        WhatsApp {siteSettings.whatsapp}
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Promotional Mid-Page CTA Banner */}
      {homeSections.midPageCtaBanner?.isVisible !== false && (
        <section className="bb-cta-strip dark-surface relative overflow-hidden py-14 text-white lg:py-16">
          {homeSections.midPageCtaBanner.backgroundImageUrl && (
            <div className="absolute inset-0 opacity-20">
              <CmsImage
                src={homeSections.midPageCtaBanner.backgroundImageUrl}
                alt={homeSections.midPageCtaBanner.backgroundImageAlt || ""}
                className="h-full w-full object-cover"
              />
            </div>
          )}
          <div className="container-page relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-sky-accent">
                {homeSections.midPageCtaBanner.eyebrow}
              </p>
              <h2 className="text-h2 mt-2 text-white">
                {homeSections.midPageCtaBanner.heading}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#E2E8F0] sm:text-base">
                {homeSections.midPageCtaBanner.body}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href={homeSections.midPageCtaBanner.ctaHref}
                className="btn-white min-h-[48px] px-6"
              >
                <span>{homeSections.midPageCtaBanner.ctaLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              {homeSections.midPageCtaBanner.secondaryCtaLabel &&
                homeSections.midPageCtaBanner.secondaryCtaHref && (
                  <Link
                    href={homeSections.midPageCtaBanner.secondaryCtaHref}
                    className="btn-ghost-light min-h-[48px] px-6"
                  >
                    {homeSections.midPageCtaBanner.secondaryCtaLabel}
                  </Link>
                )}
            </div>
          </div>
        </section>
      )}

      {/* 6. Our Valued Customers (Logo Strip) */}
      {homeSections.valueCustomers?.isVisible !== false && sortedClients.length > 0 && (
        <section className="border-y border-border-subtle bg-white py-12 lg:py-16">
          <div className="container-page">
            <div className="mx-auto max-w-2xl text-center">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-cobalt">
                {homeSections.valueCustomers.eyebrow}
              </p>
              <h2 className="text-h2 mt-1 text-navy-deep">
                {homeSections.valueCustomers.heading}
              </h2>
              {homeSections.valueCustomers.subheading && (
                <p className="mt-2 text-sm text-text-secondary">
                  {homeSections.valueCustomers.subheading}
                </p>
              )}
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
              {sortedClients.map((client) => (
                <div
                  key={client.id}
                  className="group flex flex-col items-center justify-center rounded-md border border-border-subtle bg-ice/50 p-4 text-center transition-all hover:border-cobalt/40 hover:bg-white hover:shadow-card"
                >
                  <div className="flex h-12 w-full items-center justify-center">
                    <CmsImage
                      src={client.imageUrl}
                      alt={client.alt || client.name}
                      className="max-h-11 w-auto object-contain grayscale transition-all duration-200 group-hover:grayscale-0"
                    />
                  </div>
                  <p className="mt-2 truncate text-xs font-semibold text-navy-deep">
                    {client.name}
                  </p>
                  <p className="truncate text-[10px] text-text-muted">{client.industry}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Client Testimonials Carousel */}
      {homeSections.testimonials?.isVisible !== false && sortedTestimonials.length > 0 && (
        <section className="bg-ice py-14 lg:py-20">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-cobalt">
                  {homeSections.testimonials.eyebrow}
                </p>
                <h2 className="text-h2 mt-1 text-navy-deep">
                  {homeSections.testimonials.heading}
                </h2>
                {homeSections.testimonials.subheading && (
                  <p className="mt-1 text-sm text-text-secondary">
                    {homeSections.testimonials.subheading}
                  </p>
                )}
              </div>

              {sortedTestimonials.length > 3 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setTestimonialIdx(
                        (prev) => (prev - 1 + sortedTestimonials.length) % sortedTestimonials.length
                      )
                    }
                    aria-label="Previous testimonials"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-border-subtle bg-white text-navy-deep hover:border-cobalt hover:text-cobalt"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setTestimonialIdx((prev) => (prev + 1) % sortedTestimonials.length)
                    }
                    aria-label="Next testimonials"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-border-subtle bg-white text-navy-deep hover:border-cobalt hover:text-cobalt"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((offset) => {
                const item =
                  sortedTestimonials[(testimonialIdx + offset) % sortedTestimonials.length];
                if (!item || (offset >= sortedTestimonials.length)) return null;
                return (
                  <article
                    key={`${item.id}-${offset}`}
                    className="flex flex-col justify-between rounded-md border border-border-subtle bg-white p-6 shadow-card"
                  >
                    <div>
                      <div className="flex items-center gap-1 text-cobalt" aria-label={`${item.rating} out of 5 stars`}>
                        {Array.from({ length: item.rating || 5 }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-cobalt text-cobalt" aria-hidden="true" />
                        ))}
                      </div>
                      {item.headline && (
                        <h3 className="mt-3 font-display text-base font-bold text-navy-deep">
                          {item.headline}
                        </h3>
                      )}
                      <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                        “{item.quote}”
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-3 border-t border-border-subtle pt-4">
                      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-border-subtle bg-ice">
                        <CmsImage
                          src={item.avatarUrl}
                          alt={item.authorName}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-navy-deep">
                          {item.authorName}
                        </p>
                        <p className="truncate text-xs text-text-muted">
                          {item.role}, {item.company} · {item.location}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 8. Quote Request Banner + Quick Quotation Form + FAQ Preview */}
      <section className="bg-white py-14 lg:py-20">
        <div className="container-page">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            {/* Left: Quick Quote Request Form wired to POST /api/inquiries */}
            <div className="rounded-md border border-border-subtle bg-white p-6 shadow-card sm:p-8">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-cobalt">
                {homeSections.quoteBanner.eyebrow}
              </p>
              <h2 className="text-h2 mt-1 text-navy-deep">{homeSections.quoteBanner.heading}</h2>
              <p className="mt-2 text-sm text-text-secondary">{homeSections.quoteBanner.body}</p>

              {qSuccessRef ? (
                <div className="mt-6 rounded-md border border-status-success bg-ice p-5">
                  <div className="flex items-center gap-2 text-status-success">
                    <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <h3 className="font-display text-lg font-bold text-navy-deep">
                      Quotation Request Received ({qSuccessRef.referenceNumber})
                    </h3>
                  </div>
                  <p className="mt-2 text-sm text-text-secondary">
                    Our Homagama production team has logged your specs and will reply shortly.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <a
                      href={qSuccessRef.whatsappSummaryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-whatsapp px-4 text-xs sm:text-sm"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Send on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setQSuccessRef(null)}
                      className="btn-outline-navy px-4 text-xs sm:text-sm"
                    >
                      New Quote
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleQuickQuote} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="home-q-name" className="block text-xs font-bold uppercase text-navy-deep">
                        Name / Company *
                      </label>
                      <input
                        id="home-q-name"
                        type="text"
                        required
                        value={qName}
                        onChange={(e) => setQName(e.target.value)}
                        placeholder="e.g. Kavinda / Lanka Logistics"
                        className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base text-navy-deep focus:border-cobalt focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="home-q-phone" className="block text-xs font-bold uppercase text-navy-deep">
                        Contact Number *
                      </label>
                      <input
                        id="home-q-phone"
                        type="tel"
                        inputMode="tel"
                        required
                        value={qPhone}
                        onChange={(e) => setQPhone(e.target.value)}
                        placeholder={siteSettings.whatsapp}
                        className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base text-navy-deep focus:border-cobalt focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label htmlFor="home-q-cat" className="block text-xs font-bold uppercase text-navy-deep">
                        Category
                      </label>
                      <select
                        id="home-q-cat"
                        value={qCategory}
                        onChange={(e) => setQCategory(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base text-navy-deep focus:border-cobalt focus:bg-white focus:outline-none"
                      >
                        {visibleCategories.map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="home-q-method" className="block text-xs font-bold uppercase text-navy-deep">
                        Print Method
                      </label>
                      <select
                        id="home-q-method"
                        value={qMethod}
                        onChange={(e) => setQMethod(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 text-base text-navy-deep focus:border-cobalt focus:bg-white focus:outline-none"
                      >
                        <option value="Screen Printing">Screen Printing</option>
                        <option value="DTF Printing">DTF Printing</option>
                        <option value="Embroidery">Embroidery</option>
                        <option value="Sublimation">Sublimation</option>
                        <option value="Blank / No Print">Blank / No Print</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="home-q-qty" className="block text-xs font-bold uppercase text-navy-deep">
                        Quantity
                      </label>
                      <input
                        id="home-q-qty"
                        type="number"
                        min={1}
                        max={10000}
                        value={qQty}
                        onChange={(e) => setQQty(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full rounded-sm border border-border-subtle bg-ice/40 px-3 font-mono text-base text-navy-deep focus:border-cobalt focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="home-q-msg" className="block text-xs font-bold uppercase text-navy-deep">
                      Notes / Placements
                    </label>
                    <textarea
                      id="home-q-msg"
                      rows={2}
                      value={qMessage}
                      onChange={(e) => setQMessage(e.target.value)}
                      placeholder="Fabric GSM, logo placement, or target delivery date..."
                      className="mt-1.5 w-full rounded-sm border border-border-subtle bg-ice/40 p-3 text-base text-navy-deep focus:border-cobalt focus:bg-white focus:outline-none"
                    />
                  </div>

                  {qError && (
                    <p className="text-xs font-semibold text-status-error">{qError}</p>
                  )}

                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <button
                      type="submit"
                      disabled={qSubmitting}
                      className="btn-primary min-h-[48px] flex-1"
                    >
                      {qSubmitting ? "Submitting..." : homeSections.quoteBanner.ctaLabel}
                    </button>
                    <a
                      href={
                        homeSections.quoteBanner.whatsappHref ||
                        buildWhatsAppUrl(undefined, siteSettings.whatsappInternational)
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-whatsapp min-h-[48px] px-5"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        {homeSections.quoteBanner.whatsappCtaLabel ||
                          `WhatsApp ${siteSettings.whatsapp}`}
                      </span>
                    </a>
                  </div>
                </form>
              )}
            </div>

            {/* Right: FAQ Accordion Preview */}
            <div>
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-cobalt">
                    Frequently Asked Questions
                  </p>
                  <h2 className="text-h2 mt-1 text-navy-deep">Production & Order FAQs</h2>
                </div>
                <Link
                  href="/faq"
                  className="text-xs font-bold text-cobalt hover:underline sm:text-sm"
                >
                  View All FAQs →
                </Link>
              </div>

              <div className="mt-6 space-y-2.5">
                {homeFaqs.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div
                      key={faq.id}
                      className={`rounded-md border transition-colors ${
                        isOpen
                          ? "border-cobalt bg-ice/60"
                          : "border-border-subtle bg-white hover:border-cobalt/40"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-bold text-navy-deep"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-cobalt transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <div className="border-t border-border-subtle/70 px-4 pb-4 pt-3 text-sm leading-relaxed text-text-secondary">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
