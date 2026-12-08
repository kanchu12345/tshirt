"use client";

import React, { useEffect, useState } from "react";
import { ArrowUp, MessageCircle } from "lucide-react";
import type { CmsSiteSettings } from "@/lib/cms-types";
import { buildWhatsAppUrl } from "@/lib/format";

interface FloatingUtilitiesProps {
  siteSettings: CmsSiteSettings;
}

export function FloatingUtilities({ siteSettings }: FloatingUtilitiesProps) {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 300);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const waHref =
    siteSettings.whatsappUrl ||
    buildWhatsAppUrl(
      `Hi ${siteSettings.brandName}! I would like to inquire about custom T-shirts or uniforms.`,
      siteSettings.whatsappInternational
    );

  return (
    <div className="pointer-events-none fixed bottom-[calc(16px+env(safe-area-inset-bottom))] right-4 z-50 flex flex-col items-end gap-2.5">
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll to top"
          className="pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-full border border-sky-accent/70 bg-navy text-white shadow-floating transition-transform hover:-translate-y-0.5 hover:bg-cobalt"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>
      )}

      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat on WhatsApp (${siteSettings.whatsapp})`}
        className="pointer-events-auto inline-flex h-[52px] min-w-[52px] items-center justify-center gap-2 rounded-full bg-accent-whatsapp px-3.5 font-display text-sm font-bold text-navy-deep shadow-floating transition-transform hover:-translate-y-0.5 hover:bg-accent-whatsappHover sm:px-4"
      >
        <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    </div>
  );
}
