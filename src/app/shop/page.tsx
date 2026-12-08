import React from "react";
import type { Metadata } from "next";
import { getCmsSnapshot } from "@/lib/cms";
import { buildPageMetadata } from "@/lib/seo";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCmsSnapshot();
  return buildPageMetadata({
    cms,
    title: "Shop Apparel & Promotional Products",
    description: cms.homeSections.categoriesHeading.subtitle || cms.siteSettings.tagline,
    canonicalPath: "/shop",
  });
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const cms = await getCmsSnapshot();

  return (
    <ShopCatalogClient
      initialProducts={cms.products}
      categories={cms.categories}
      siteSettings={cms.siteSettings}
      heading={cms.homeSections.categoriesHeading.heading || "All Apparel & Merchandise"}
      subheading={
        cms.homeSections.categoriesHeading.subtitle ||
        "Browse blank garments or custom-branded production lines."
      }
      initialCategory={params.category ?? ""}
      initialQuery={params.q ?? ""}
    />
  );
}
