import React from "react";
import type { Metadata } from "next";
import { getCmsSnapshot } from "@/lib/cms";
import { buildPageMetadata, sanitizeSeoText } from "@/lib/seo";
import { FaqPageClient } from "@/components/faq/FaqPageClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCmsSnapshot();
  return buildPageMetadata({
    cms,
    title: cms.pages.faq.heading,
    description: cms.pages.faq.subtitle,
    canonicalPath: "/faq",
    imageUrl: cms.pages.faq.bannerImageUrl,
  });
}

export default async function FaqPage() {
  const cms = await getCmsSnapshot();
  const sortedFaqs = [...cms.faqs].sort(
    (a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999)
  );
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: sortedFaqs.map((item) => ({
      "@type": "Question",
      name: sanitizeSeoText(item.question),
      acceptedAnswer: {
        "@type": "Answer",
        text: sanitizeSeoText(item.answer),
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <FaqPageClient faqPage={cms.pages.faq} faqs={sortedFaqs} />
    </>
  );
}
