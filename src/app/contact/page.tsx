import React from "react";
import type { Metadata } from "next";
import { getCmsSnapshot } from "@/lib/cms";
import { buildPageMetadata, sanitizeSeoText } from "@/lib/seo";
import { ContactFaqClient } from "@/components/contact/ContactFaqClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCmsSnapshot();
  return buildPageMetadata({
    cms,
    title: cms.pages.contact.heading,
    description: cms.pages.contact.subtitle,
    canonicalPath: "/contact",
    imageUrl: cms.pages.contact.bannerImageUrl,
  });
}

export default async function ContactPage() {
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
      <ContactFaqClient
        contact={cms.pages.contact}
        siteSettings={cms.siteSettings}
        faqs={sortedFaqs}
      />
    </>
  );
}
