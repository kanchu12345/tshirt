import React from "react";
import type { Metadata } from "next";
import { getCmsSnapshot } from "@/lib/cms";
import { buildPageMetadata } from "@/lib/seo";
import { SizeGuidePageClient } from "@/components/size/SizeGuidePageClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCmsSnapshot();
  return buildPageMetadata({
    cms,
    title: cms.pages.sizeGuide?.heading || "Size Guide",
    description: cms.pages.sizeGuide?.subtitle || cms.siteSettings.tagline,
    canonicalPath: "/size-guide",
  });
}

export default async function SizeGuidePage() {
  const cms = await getCmsSnapshot();
  if (!cms.pages.sizeGuide) return null;
  return <SizeGuidePageClient sizeGuide={cms.pages.sizeGuide} />;
}
