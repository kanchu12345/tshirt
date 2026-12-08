"use client";

import React from "react";
import { usePathname } from "next/navigation";
import type { CmsSnapshot } from "@/lib/cms-types";
import { AnnouncementBar } from "./AnnouncementBar";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { MobileNavDrawer } from "./MobileNavDrawer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { SizeGuideModal } from "@/components/modals/SizeGuideModal";
import { QuickViewModal } from "@/components/modals/QuickViewModal";
import { ToastBanner } from "@/components/ui/ToastBanner";
import { FloatingUtilities } from "./FloatingUtilities";

interface StorefrontShellProps {
  cms: CmsSnapshot;
  children: React.ReactNode;
}

export function StorefrontShell({ cms, children }: StorefrontShellProps) {
  const pathname = usePathname() || "/";
  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute) {
    return (
      <>
        <main className="min-h-screen flex-1">{children}</main>
        <ToastBanner />
      </>
    );
  }

  return (
    <>
      <AnnouncementBar siteSettings={cms.siteSettings} navigation={cms.navigation} />
      <SiteHeader siteSettings={cms.siteSettings} navigation={cms.navigation} />
      <main className="flex-1">{children}</main>
      <SiteFooter siteSettings={cms.siteSettings} navigation={cms.navigation} />
      <FloatingUtilities siteSettings={cms.siteSettings} />
      <MobileNavDrawer siteSettings={cms.siteSettings} navigation={cms.navigation} />
      <CartDrawer siteSettings={cms.siteSettings} />
      <SizeGuideModal sizeGuide={cms.pages.sizeGuide} />
      <QuickViewModal siteSettings={cms.siteSettings} />
      <ToastBanner />
    </>
  );
}
