import React from "react";
import { getCmsSnapshot } from "@/lib/cms";
import { AdminHomeClient } from "@/components/admin/AdminHomeClient";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const cms = await getCmsSnapshot();
  return (
    <AdminHomeClient
      initialHeroSlides={cms.heroSlides}
      initialMobileCards={cms.mobilePromoCards}
      initialHomeSections={cms.homeSections}
    />
  );
}
