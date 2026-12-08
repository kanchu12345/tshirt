import React from "react";
import { getCmsSnapshot } from "@/lib/cms";
import { AdminHomeClient } from "@/components/admin/AdminHomeClient";

export const dynamic = "force-static";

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
