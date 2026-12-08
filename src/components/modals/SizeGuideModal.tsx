"use client";

import React, { useEffect, useState } from "react";
import { Ruler, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { CmsSizeGuidePage } from "@/lib/cms-types";

interface SizeGuideModalProps {
  sizeGuide?: CmsSizeGuidePage;
}

export function SizeGuideModal({ sizeGuide }: SizeGuideModalProps) {
  const { isSizeGuideOpen, closeSizeGuide, sizeGuideFit } = useStore();
  const tables = sizeGuide?.tables || [];
  const [selectedTableId, setSelectedTableId] = useState<string>(tables[0]?.id || "");
  const [unit, setUnit] = useState<"cm" | "in">("cm");

  useEffect(() => {
    if (tables.length === 0) return;
    const match = tables.find((t) =>
      t.id.toLowerCase().includes(sizeGuideFit.toLowerCase())
    );
    setSelectedTableId(match ? match.id : tables[0].id);
  }, [sizeGuideFit, isSizeGuideOpen, tables]);

  if (!isSizeGuideOpen || !sizeGuide || tables.length === 0) return null;

  const activeTable = tables.find((t) => t.id === selectedTableId) ?? tables[0];
  const rows = activeTable[unit] || [];

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={sizeGuide.heading}
    >
      <button
        type="button"
        aria-label="Close size guide"
        onClick={closeSizeGuide}
        className="fixed inset-0 bg-navy-deep/65 backdrop-blur-[1px]"
      />

      <div className="max-h-sheet relative z-10 flex w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-drawer sm:rounded-xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-border-subtle bg-navy-deep px-4 py-3 text-white sm:px-6">
          <div className="flex items-center gap-2">
            <Ruler className="h-5 w-5 text-sky-accent" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-white">
              {sizeGuide.heading}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeSizeGuide}
            aria-label="Close size guide"
            className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-white hover:bg-white/10"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="overscroll-contain safe-bottom flex-1 overflow-y-auto px-4 py-4 sm:px-6">
          {/* Controls: Fit Tabs + cm / in Segmented Pill */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap gap-1 rounded-sm border border-border-subtle bg-ice p-1">
              {tables.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTableId(t.id)}
                  className={`min-h-[38px] rounded-sm px-3 text-xs font-semibold transition-colors sm:text-sm ${
                    activeTable.id === t.id
                      ? "bg-cobalt text-white"
                      : "text-text-secondary hover:text-navy-deep"
                  }`}
                >
                  {t.title.split("(")[0].trim()}
                </button>
              ))}
            </div>

            <div
              role="group"
              aria-label="Measurement unit"
              className="inline-flex rounded-sm border border-border-subtle bg-ice p-1"
            >
              <button
                type="button"
                onClick={() => setUnit("cm")}
                className={`min-h-[38px] min-w-[48px] rounded-sm px-3 text-xs font-bold uppercase transition-colors ${
                  unit === "cm"
                    ? "bg-white text-navy-deep shadow-sm"
                    : "text-text-secondary"
                }`}
              >
                cm
              </button>
              <button
                type="button"
                onClick={() => setUnit("in")}
                className={`min-h-[38px] min-w-[48px] rounded-sm px-3 text-xs font-bold uppercase transition-colors ${
                  unit === "in"
                    ? "bg-white text-navy-deep shadow-sm"
                    : "text-text-secondary"
                }`}
              >
                in
              </button>
            </div>
          </div>

          <p className="mt-3 text-xs text-text-secondary sm:text-sm">{activeTable.note}</p>

          <div className="mt-4 max-w-full overflow-x-auto rounded-md border border-border-subtle">
            <table className="w-full min-w-[420px] border-collapse text-left text-sm">
              <thead className="bg-ice text-xs font-semibold uppercase tracking-wide text-navy-deep">
                <tr>
                  {activeTable.columns.map((col, idx) => (
                    <th
                      key={col}
                      className={`px-3 py-3 ${
                        idx === 0 ? "sticky left-0 z-10 bg-ice" : ""
                      }`}
                    >
                      {col} ({unit})
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle bg-white">
                {rows.map((row) => (
                  <tr key={row.size} className="hover:bg-ice/60">
                    <td className="sticky left-0 bg-white px-3 py-2.5 font-mono font-bold text-navy-deep">
                      {row.size}
                    </td>
                    <td className="px-3 py-2.5 font-mono tabular-nums text-navy-deep">
                      {row.chest}
                    </td>
                    <td className="px-3 py-2.5 font-mono tabular-nums text-navy-deep">
                      {row.length}
                    </td>
                    <td className="px-3 py-2.5 font-mono tabular-nums text-navy-deep">
                      {row.shoulder}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 rounded-md bg-ice p-3.5 text-xs leading-relaxed text-text-secondary">
            <p className="font-semibold text-navy-deep">{sizeGuide.flatLayTip}</p>
            <p className="mt-1">{sizeGuide.garmentVsBodyNote}</p>
            <p className="mt-1 font-medium text-status-success">
              {sizeGuide.exchangeReassurance}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
