import React from "react";
import type { TeeFit } from "@/lib/copy";

interface TeePreviewProps {
  colorHex: string;
  colorName: string;
  fit: TeeFit;
  category?: string;
  slug?: string;
  gsm?: number;
  className?: string;
}

function isVeryLightColor(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.72;
}

export function TeePreview({
  colorHex,
  colorName,
  fit,
  category,
  slug,
  gsm,
  className = "",
}: TeePreviewProps) {
  const lightTee = isVeryLightColor(colorHex);
  const strokeColor = lightTee ? "rgba(17, 18, 20, 0.24)" : "rgba(255, 255, 255, 0.18)";
  const graphicInk = lightTee ? "#111214" : "#FAF9F6";
  const isOversized = fit === "Oversized" || fit === "Boxy";
  const isGraphic = category === "Graphic Tees";
  const isPocket = slug?.includes("pocket");
  const isBundle = slug?.includes("3-pack") || slug?.includes("bundle");

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-subtle ${className}`}
      role="img"
      aria-label={`${colorName} ${fit} cotton T-shirt preview`}
    >
      {/* Subtle editorial grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 35%, rgba(255,255,255,0.65) 0%, rgba(241,239,234,0) 70%)",
        }}
      />

      {/* Bundle background stacked silhouettes */}
      {isBundle && (
        <svg
          aria-hidden="true"
          viewBox="0 0 240 280"
          className="absolute h-[78%] w-[78%] translate-x-3 -translate-y-2 opacity-60"
        >
          <path
            d="M72 44 L96 34 C104 46 136 46 144 34 L168 44 L204 72 L186 106 L166 94 L166 238 L74 238 L74 94 L54 106 L36 72 Z"
            fill="#EAE4D7"
            stroke="rgba(17,18,20,0.2)"
            strokeWidth="2"
          />
        </svg>
      )}

      {/* Main Garment Silhouette */}
      <svg
        aria-hidden="true"
        viewBox="0 0 240 280"
        className="relative z-10 h-[82%] w-[82%] drop-shadow-sm transition-transform duration-200"
      >
        {isOversized ? (
          <>
            {/* Drop-shoulder boxy silhouette */}
            <path
              d="M64 42 L94 32 C104 47 136 47 146 32 L176 42 L218 82 L194 124 L172 108 L172 244 L68 244 L68 108 L46 124 L22 82 Z"
              fill={colorHex}
              stroke={strokeColor}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Thick 1-inch ribbed collar */}
            <path
              d="M94 32 C104 49 136 49 146 32"
              fill="none"
              stroke={strokeColor}
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Drop shoulder seam lines */}
            <line x1="68" y1="68" x2="68" y2="108" stroke={strokeColor} strokeWidth="1.5" />
            <line x1="172" y1="68" x2="172" y2="108" stroke={strokeColor} strokeWidth="1.5" />
          </>
        ) : (
          <>
            {/* Tailored regular crew silhouette */}
            <path
              d="M74 42 L98 33 C107 46 133 46 142 33 L166 42 L202 72 L184 106 L164 94 L164 242 L76 242 L76 94 L56 106 L38 72 Z"
              fill={colorHex}
              stroke={strokeColor}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M98 33 C107 47 133 47 142 33"
              fill="none"
              stroke={strokeColor}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </>
        )}

        {/* Pocket tee detail */}
        {isPocket && (
          <path
            d="M132 98 L156 98 L156 124 L144 130 L132 124 Z"
            fill={colorHex}
            stroke={strokeColor}
            strokeWidth="2"
          />
        )}

        {/* Graphic tee editorial emblem */}
        {isGraphic && (
          <g opacity="0.88">
            <rect
              x="92"
              y="92"
              width="56"
              height="68"
              rx="4"
              fill="none"
              stroke={graphicInk}
              strokeWidth="1.75"
              strokeDasharray={slug?.includes("pettah") ? "none" : "4 3"}
            />
            <circle cx="120" cy="116" r="11" fill="none" stroke={graphicInk} strokeWidth="2" />
            <line x1="102" y1="138" x2="138" y2="138" stroke={graphicInk} strokeWidth="2" />
            <line x1="108" y1="146" x2="132" y2="146" stroke={graphicInk} strokeWidth="1.5" />
          </g>
        )}
      </svg>

      {/* Bottom right subtle GSM watermark */}
      {gsm && (
        <span className="pointer-events-none absolute bottom-2 left-2.5 z-10 rounded-sm bg-canvas/85 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wide text-text-secondary backdrop-blur-sm">
          {gsm} GSM
        </span>
      )}
    </div>
  );
}
