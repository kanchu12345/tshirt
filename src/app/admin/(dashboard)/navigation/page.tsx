import React from "react";
import { getCmsSnapshot } from "@/lib/cms";
import { AdminNavigationClient } from "@/components/admin/AdminNavigationClient";

export const dynamic = "force-static";

export default async function AdminNavigationPage() {
  const cms = await getCmsSnapshot();
  return <AdminNavigationClient initialNavigation={cms.navigation} />;
}
