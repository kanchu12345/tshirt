import React from "react";
import { ImageOff } from "lucide-react";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function resolveCmsImageSrc(src?: string | null): string {
  const cleanSrc = typeof src === "string" ? src.trim() : "";
  if (!cleanSrc) return "";
  if (
    cleanSrc.startsWith("/") &&
    BASE_PATH &&
    !cleanSrc.startsWith(`${BASE_PATH}/`) &&
    cleanSrc !== BASE_PATH
  ) {
    return `${BASE_PATH}${cleanSrc}`;
  }
  return cleanSrc;
}

interface CmsImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src?: string | null;
  alt: string;
  fallbackLabel?: string;
}

export function CmsImage({
  src,
  alt,
  className = "",
  fallbackLabel,
  ...rest
}: CmsImageProps) {
  const resolvedSrc = resolveCmsImageSrc(src);
  if (!resolvedSrc) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-ice text-text-muted ${className}`}
        role="img"
        aria-label={alt || fallbackLabel || "Image placeholder"}
      >
        <ImageOff className="h-6 w-6 opacity-50" aria-hidden="true" />
        {fallbackLabel && (
          <span className="mt-1 px-2 text-center text-[11px] font-medium opacity-75">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/next/no-img-element
    <img src={resolvedSrc} alt={alt} className={className} {...rest} />
  );
}
