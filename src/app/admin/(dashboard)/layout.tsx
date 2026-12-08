import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { getCmsSnapshot } from "@/lib/cms";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const cms = await getCmsSnapshot();

  return (
    <AdminShell username={session.sub} brandName={cms.siteSettings.brandName}>
      {children}
    </AdminShell>
  );
}
