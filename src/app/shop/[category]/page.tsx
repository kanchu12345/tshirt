import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCmsSnapshot } from "@/lib/cms";
import { buildPageMetadata, getSiteUrl, sanitizeSeoText } from "@/lib/seo";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";

export const dynamic = "force-static";

export async function generateStaticParams() {
  const cms = await getCmsSnapshot();
  return cms.categories
    .filter((c) => c.isVisible !== false)
    .map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const cms = await getCmsSnapshot();
  const cat = cms.categories.find(
    (c) => c.slug === category && c.isVisible !== false
  );
  if (!cat) return {};

  return buildPageMetadata({
    cms,
    title: cat.seoTitle || cat.name,
    description: cat.seoDescription || cat.description,
    canonicalPath: `/shop/${cat.slug}`,
    imageUrl: cat.imageUrl,
  });
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const cms = await getCmsSnapshot();
  const cat = cms.categories.find((c) => c.slug === category && c.isVisible !== false);

  if (!cat) {
    notFound();
  }

  const products = cms.products.filter(
    (p) => p.isVisible !== false && p.categorySlug === cat.slug
  );

  const siteUrl = getSiteUrl();

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Shop", item: `${siteUrl}/shop` },
      {
        "@type": "ListItem",
        position: 3,
        name: sanitizeSeoText(cat.name),
        item: `${siteUrl}/shop/${cat.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ShopCatalogClient
        initialProducts={products}
        categories={cms.categories}
        siteSettings={cms.siteSettings}
        heading={cat.name}
        subheading={cat.description}
        bannerImageUrl={cat.imageUrl}
        bannerImageAlt={cat.imageAlt}
        hideCategoryFilter
      />
    </>
  );
}
