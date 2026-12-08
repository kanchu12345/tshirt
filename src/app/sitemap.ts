import type { MetadataRoute } from "next";
import { getCmsSnapshot } from "@/lib/cms";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

function parseSafeDate(value?: string | null, fallback: Date = new Date()): Date {
  if (!value) return fallback;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const cms = await getCmsSnapshot();
  const baseUrl = getSiteUrl();
  const now = parseSafeDate(cms.updatedAt);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/shop`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/custom-orders`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${baseUrl}/get-a-quote`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${baseUrl}/gallery`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${baseUrl}/size-guide`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/faq`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = cms.categories
    .filter((c) => c.isVisible !== false && Boolean(c.slug))
    .map((c) => ({
      url: `${baseUrl}/shop/${c.slug}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.85,
    }));

  const productRoutes: MetadataRoute.Sitemap = cms.products
    .filter((p) => p.isVisible !== false && Boolean(p.slug))
    .map((p) => ({
      url: `${baseUrl}/products/${p.slug}`,
      lastModified: parseSafeDate(p.updatedAt, now),
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
