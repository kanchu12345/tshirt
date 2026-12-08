import React from "react";
import type { Metadata } from "next";
import { getCmsSnapshot } from "@/lib/cms";
import { buildPageMetadata } from "@/lib/seo";
import { HomeClient } from "@/components/home/HomeClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCmsSnapshot();
  return buildPageMetadata({
    cms,
    title: cms.siteSettings.seoDefaults?.title || cms.siteSettings.brandName,
    description: cms.siteSettings.seoDefaults?.description || cms.siteSettings.tagline,
    canonicalPath: "/",
  });
}

export default async function HomePage() {
  const cms = await getCmsSnapshot();
  return <HomeClient cms={cms} />;
}
