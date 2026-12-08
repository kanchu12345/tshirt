import React from "react";
import { getCmsSnapshot } from "@/lib/cms";
import { listInquiries } from "@/lib/inquiries";
import { AdminOverviewClient } from "@/components/admin/AdminOverviewClient";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [cms, inquiries] = await Promise.all([getCmsSnapshot(), listInquiries()]);

  return (
    <AdminOverviewClient
      initialInquiries={inquiries}
      productCount={cms.products.length}
      mediaCount={cms.mediaLibrary.length}
      categoryCount={cms.categories.length}
    />
  );
}
