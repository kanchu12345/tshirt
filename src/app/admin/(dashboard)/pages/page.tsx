import React from "react";
import { getCmsSnapshot } from "@/lib/cms";
import { AdminPagesClient } from "@/components/admin/AdminPagesClient";

export const dynamic = "force-dynamic";

export default async function AdminPagesPage() {
  const cms = await getCmsSnapshot();
  return <AdminPagesClient initialPages={cms.pages} />;
}
