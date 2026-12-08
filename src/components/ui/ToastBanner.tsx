"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function ToastBanner() {
  const { toastMessage } = useStore();

  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 left-1/2 z-[70] w-[calc(100%-32px)] max-w-sm -translate-x-1/2"
    >
      <div className="flex items-center gap-2.5 rounded-md border border-sky-accent/40 bg-navy-deep px-4 py-3 text-sm font-medium text-white shadow-drawer">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-accent-whatsapp" aria-hidden="true" />
        <span className="truncate">{toastMessage}</span>
      </div>
    </div>
  );
}
