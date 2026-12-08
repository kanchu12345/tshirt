"use client";

import React from "react";

interface SizePillSelectorProps {
  availableSizes: string[];
  selectedSize: string | null;
  onSelect: (size: string) => void;
  hasError?: boolean;
}

export function SizePillSelector({
  availableSizes,
  selectedSize,
  onSelect,
  hasError = false,
}: SizePillSelectorProps) {
  const sizesToRender =
    availableSizes.length > 0 ? availableSizes : ["XS", "S", "M", "L", "XL", "XXL"];

  return (
    <div>
      <div
        role="radiogroup"
        aria-label="Select garment size"
        className={`flex flex-wrap gap-2 ${
          hasError ? "rounded-sm p-1 ring-1 ring-status-error" : ""
        }`}
      >
        {sizesToRender.map((size) => {
          const isSelected = selectedSize === size;

          return (
            <button
              key={size}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelect(size)}
              className={`relative flex min-h-[44px] min-w-[52px] items-center justify-center rounded-sm px-3 text-sm font-semibold transition-colors ${
                isSelected
                  ? "border-2 border-cobalt bg-navy-deep text-white"
                  : "border border-border-subtle bg-white text-navy-deep hover:border-cobalt"
              }`}
            >
              {size}
            </button>
          );
        })}
      </div>
      {hasError && (
        <p className="mt-1.5 text-xs font-medium text-status-error">
          Select a size to continue
        </p>
      )}
    </div>
  );
}
