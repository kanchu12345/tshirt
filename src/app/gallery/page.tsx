import React from "react";
import type { Metadata } from "next";
import { getCmsSnapshot } from "@/lib/cms";
import { buildPageMetadata } from "@/lib/seo";
import { GalleryPageClient } from "@/components/gallery/GalleryPageClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCmsSnapshot();
  return buildPageMetadata({
    cms,
    title: cms.pages.gallery.heading,
    description: cms.pages.gallery.subtitle,
    canonicalPath: "/gallery",
    imageUrl: cms.pages.gallery.bannerImageUrl,
  });
}

export default async function GalleryPage() {
  const cms = await getCmsSnapshot();
  return <GalleryPageClient gallery={cms.pages.gallery} />;
}
