import React from "react";
import type { CmsSiteSettings } from "@/lib/cms-types";
import { CmsImage } from "@/components/ui/CmsImage";

const LIGHT_LOGO_PATH = "/images/brand/thread-and-stitch-logo.png";
const DARK_SURFACE_LOGO_PATH = "/images/brand/thread-and-stitch-logo-light.png";

interface BrandLogoProps {
  siteSettings: CmsSiteSettings;
  surface: "light" | "dark";
  imageClassName: string;
}

/**
 * Renders the brand logo adapted for light or dark backgrounds, keeping the
 * brand name accessible via `sr-only` without duplicating the embedded wordmark.
 */
export function BrandLogo({
  siteSettings,
  surface,
  imageClassName,
}: BrandLogoProps) {
  const rawLogoUrl = siteSettings.logoImageUrl?.trim() || "";
  const resolvedLogoUrl =
    surface === "dark" && rawLogoUrl === LIGHT_LOGO_PATH
      ? DARK_SURFACE_LOGO_PATH
      : rawLogoUrl;

  if (!resolvedLogoUrl) {
    return (
      <>
        <span
          className={`shrink-0 rounded-full ${
            surface === "dark" ? "h-2.5 w-2.5 bg-sky-accent" : "h-3 w-3 bg-cobalt"
          }`}
          aria-hidden="true"
        />
        <span className="truncate">{siteSettings.brandName}</span>
      </>
    );
  }

  return (
    <>
      <CmsImage
        src={resolvedLogoUrl}
        alt={siteSettings.logoAlt || siteSettings.brandName}
        className={imageClassName}
      />
      <span className="sr-only">{siteSettings.brandName}</span>
    </>
  );
}
