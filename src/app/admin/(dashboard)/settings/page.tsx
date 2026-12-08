import React from "react";
import { getCmsSnapshot } from "@/lib/cms";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const cms = await getCmsSnapshot();
  return <AdminSettingsClient initialSettings={cms.siteSettings} />;
}
