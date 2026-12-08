import React from "react";
import type { Metadata } from "next";
import { getCmsSnapshot } from "@/lib/cms";
import { buildPageMetadata } from "@/lib/seo";
import { CustomOrdersClient } from "@/components/custom/CustomOrdersClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCmsSnapshot();
  return buildPageMetadata({
    cms,
    title: cms.pages.customOrders.heading,
    description: cms.pages.customOrders.subtitle,
    canonicalPath: "/custom-orders",
    imageUrl: cms.pages.customOrders.bannerImageUrl,
  });
}

export default async function CustomOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  const params = await searchParams;
  const cms = await getCmsSnapshot();

  return (
    <CustomOrdersClient
      customOrders={cms.pages.customOrders}
      getAQuote={cms.pages.getAQuote}
      categories={cms.categories}
      products={cms.products}
      siteSettings={cms.siteSettings}
      mode="custom-orders"
      initialProductSlug={params.product ?? ""}
    />
  );
}
