import React from "react";
import { ImageOff } from "lucide-react";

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
  const cleanSrc = typeof src === "string" ? src.trim() : "";
  if (!cleanSrc) {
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
    // eslint-disable-next-line @next/next/no-img-element
    <img src={cleanSrc} alt={alt} className={className} {...rest} />
  );
}
