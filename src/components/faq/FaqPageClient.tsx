"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { CmsFaq, CmsFaqPage } from "@/lib/cms-types";
import { CmsImage } from "@/components/ui/CmsImage";

interface FaqPageClientProps {
  faqPage: CmsFaqPage;
  faqs: CmsFaq[];
}

export function FaqPageClient({ faqPage, faqs }: FaqPageClientProps) {
  const categories =
    faqPage.filterCategories && faqPage.filterCategories.length > 0
      ? faqPage.filterCategories
      : ["All", ...Array.from(new Set(faqs.map((f) => f.category)))];

  const [activeCat, setActiveCat] = useState(categories[0] || "All");
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  const filteredFaqs = useMemo(() => {
    const sorted = [...faqs].sort(
      (a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999)
    );
    if (!activeCat || activeCat === "All") return sorted;
    return sorted.filter((f) => f.category === activeCat);
  }, [faqs, activeCat]);

  return (
    <div>
      <section className="dark-surface relative overflow-hidden bg-navy py-10 text-white lg:py-14">
        {faqPage.bannerImageUrl && (
          <div className="absolute inset-0 opacity-20">
            <CmsImage
              src={faqPage.bannerImageUrl}
              alt={faqPage.bannerImageAlt || faqPage.heading}
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <div className="container-page relative z-10 max-w-3xl">
          <span className="bb-eyebrow-dark inline-flex rounded-full px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider">
            {faqPage.eyebrow}
          </span>
          <h1 className="text-h1 mt-3 text-white">{faqPage.heading}</h1>
          <p className="text-body-lg mt-2 text-[#E2E8F0]">{faqPage.subtitle}</p>
        </div>
      </section>

      <div className="container-page py-10 lg:py-14">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCat(cat)}
              className={`min-h-[40px] rounded-sm px-4 text-xs font-bold uppercase tracking-wider transition-colors sm:text-sm ${
                activeCat === cat
                  ? "bg-cobalt text-white"
                  : "border border-border-subtle bg-ice text-navy-deep hover:border-cobalt"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-8 max-w-3xl space-y-3">
          {filteredFaqs.map((faq) => {
            const isOpen = openId === faq.id;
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
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  aria-expanded={isOpen}
                  className="flex min-h-[56px] w-full items-center justify-between gap-3 px-5 py-3.5 text-left"
                >
                  <div>
                    <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-cobalt">
                      {faq.category}
                    </span>
                    <span className="mt-0.5 block text-sm font-bold text-navy-deep sm:text-base">
                      {faq.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-cobalt transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-border-subtle/70 px-5 pb-5 pt-3 text-sm leading-relaxed text-text-secondary">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <section className="dark-surface mt-12 rounded-md border-l-4 border-sky-accent bg-navy p-6 text-white sm:p-8">
          <h2 className="text-h2 text-white">{faqPage.bottomCtaTitle}</h2>
          <p className="mt-2 max-w-2xl text-sm text-[#E2E8F0]">{faqPage.bottomCtaBody}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href={faqPage.bottomCtaHref} className="btn-white px-6">
              {faqPage.bottomCtaLabel}
            </Link>
            <Link href="/get-a-quote" className="btn-ghost-light px-6">
              Get a Quote
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
