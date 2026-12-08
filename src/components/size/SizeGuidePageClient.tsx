"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { CmsSizeGuidePage } from "@/lib/cms-types";

interface SizeGuidePageClientProps {
  sizeGuide: CmsSizeGuidePage;
}

export function SizeGuidePageClient({ sizeGuide }: SizeGuidePageClientProps) {
  const [unit, setUnit] = useState<"cm" | "in">("cm");

  return (
    <div>
      <section className="dark-surface bg-navy py-10 text-white lg:py-14">
        <div className="container-page flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="bb-eyebrow-dark inline-flex rounded-full px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider">
              {sizeGuide.eyebrow}
            </span>
            <h1 className="text-h1 mt-3 text-white">{sizeGuide.heading}</h1>
            <p className="mt-2 text-sm text-[#E2E8F0] sm:text-base">{sizeGuide.subtitle}</p>
          </div>

          <div
            role="group"
            aria-label="Measurement unit"
            className="inline-flex rounded-sm border border-silver/30 bg-navy-deep p-1"
          >
            <button
              type="button"
              onClick={() => setUnit("cm")}
              className={`min-h-[40px] min-w-[56px] rounded-sm px-4 text-xs font-bold uppercase transition-colors ${
                unit === "cm" ? "bg-cobalt text-white" : "text-silver hover:text-white"
              }`}
            >
              cm
            </button>
            <button
              type="button"
              onClick={() => setUnit("in")}
              className={`min-h-[40px] min-w-[56px] rounded-sm px-4 text-xs font-bold uppercase transition-colors ${
                unit === "in" ? "bg-cobalt text-white" : "text-silver hover:text-white"
              }`}
            >
              in
            </button>
          </div>
        </div>
      </section>

      <div className="container-page py-10 lg:py-14">
        <p className="mb-6 rounded-md border-l-4 border-cobalt bg-ice p-4 text-sm font-medium text-navy-deep">
          {sizeGuide.flatLayTip}
        </p>

        <div className="space-y-8">
          {(sizeGuide.tables || []).map((data) => {
            const rows = data[unit] || [];
            return (
              <section
                key={data.id}
                className="rounded-md border border-border-subtle bg-white p-5 shadow-card sm:p-6"
              >
                <h2 className="text-h2 text-navy-deep">{data.title}</h2>
                <p className="mt-1 text-sm text-text-secondary">{data.note}</p>

                <div className="mt-4 max-w-full overflow-x-auto rounded-sm border border-border-subtle">
                  <table className="w-full min-w-[440px] border-collapse text-left text-sm">
                    <thead className="bg-ice text-xs font-bold uppercase tracking-wide text-navy-deep">
                      <tr>
                        {data.columns.map((col, idx) => (
                          <th
                            key={col}
                            className={`px-4 py-3 ${idx === 0 ? "sticky left-0 z-10 bg-ice" : ""}`}
                          >
                            {col} ({unit})
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle">
                      {rows.map((row) => (
                        <tr key={row.size} className="hover:bg-ice/50">
                          <td className="sticky left-0 bg-white px-4 py-3 font-mono font-bold text-navy-deep">
                            {row.size}
                          </td>
                          <td className="px-4 py-3 font-mono tabular-nums text-navy-deep">
                            {row.chest}
                          </td>
                          <td className="px-4 py-3 font-mono tabular-nums text-navy-deep">
                            {row.length}
                          </td>
                          <td className="px-4 py-3 font-mono tabular-nums text-navy-deep">
                            {row.shoulder}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}
        </div>

        <div className="mt-8 rounded-md border border-border-subtle bg-ice p-6 text-sm text-text-secondary">
          <p className="font-semibold text-navy-deep">{sizeGuide.garmentVsBodyNote}</p>
          <p className="mt-1.5 font-medium text-status-success">{sizeGuide.exchangeReassurance}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/shop" className="btn-primary px-5">
              Shop Catalog
            </Link>
            <Link href="/get-a-quote" className="btn-outline-navy px-5">
              Request Sample Size Set
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
