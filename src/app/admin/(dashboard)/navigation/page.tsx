import React from "react";
import { getCmsSnapshot } from "@/lib/cms";
import { AdminNavigationClient } from "@/components/admin/AdminNavigationClient";

export const dynamic = "force-dynamic";

export default async function AdminNavigationPage() {
  const cms = await getCmsSnapshot();
  return <AdminNavigationClient initialNavigation={cms.navigation} />;
}
