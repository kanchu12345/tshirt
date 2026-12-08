import type { Metadata } from "next";
import type { CmsSnapshot } from "./cms-types";

const DEFAULT_SITE_URL = "https://threadandstitch.lk";
export const DEFAULT_AUTHOR_NAME = "Infinite Web Design";
export const DEFAULT_AUTHOR_URL = "https://infiniteweb.dev/";

export function getMetadataBaseUrl(): URL {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).trim();
  try {
    return new URL(raw);
  } catch {
    return new URL(DEFAULT_SITE_URL);
  }
}

export function getSiteUrl(): string {
  return getMetadataBaseUrl().toString().replace(/\/+$/, "");
}

export function toAbsoluteUrl(
  siteUrl: string,
  maybeUrl?: string | null
): string | undefined {
  if (!maybeUrl) return undefined;
  const trimmed = maybeUrl.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${siteUrl}${normalizedPath}`;
}

/**
 * Normalizes SEO strings and replaces em-dashes with ASCII hyphens.
 */
export function sanitizeSeoText(value?: string | null): string {
  if (!value) return "";
  return value
    .replace(/\s*\u2014\s*/g, " - ")
    .replace(/\s+/g, " ")
    .trim();
}

export interface BuildPageMetadataInput {
  cms: CmsSnapshot;
  title?: string | null;
  description?: string | null;
  canonicalPath: string;
  imageUrl?: string | null;
  noIndex?: boolean;
}

export function buildPageMetadata({
  cms,
  title,
  description,
  canonicalPath,
  imageUrl,
  noIndex = false,
}: BuildPageMetadataInput): Metadata {
  const { siteSettings } = cms;
  const brandName = sanitizeSeoText(siteSettings.brandName || "Thread & Stitch");
  const siteUrl = getSiteUrl();

  const rawTitle = sanitizeSeoText(
    title || siteSettings.seoDefaults?.title || brandName
  );
  const alreadyHasBrand =
    rawTitle.toLowerCase().includes(brandName.toLowerCase());

  const fullSocialTitle = alreadyHasBrand
    ? rawTitle
    : `${rawTitle} | ${brandName}`;

  const cleanDescription = sanitizeSeoText(
    description ||
      siteSettings.seoDefaults?.description ||
      siteSettings.tagline
  );

  const ogImage = toAbsoluteUrl(
    siteUrl,
    imageUrl || siteSettings.seoDefaults?.ogImageUrl
  );
  const canonicalAbsolute = toAbsoluteUrl(siteUrl, canonicalPath);

  return {
    title: alreadyHasBrand ? { absolute: rawTitle } : rawTitle,
    description: cleanDescription,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      locale: "en_LK",
      siteName: brandName,
      url: canonicalAbsolute,
      title: fullSocialTitle,
      description: cleanDescription,
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: fullSocialTitle,
      description: cleanDescription,
      images: ogImage ? [ogImage] : undefined,
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}
