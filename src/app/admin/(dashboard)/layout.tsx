import React from "react";
import { getCmsSnapshot } from "@/lib/cms";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-static";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cms = await getCmsSnapshot();

  return (
    <AdminShell username="admin" brandName={cms.siteSettings.brandName}>
      {children}
    </AdminShell>
  );
}
