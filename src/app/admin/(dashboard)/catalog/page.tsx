import React from "react";
import { getCmsSnapshot } from "@/lib/cms";
import { AdminCatalogClient } from "@/components/admin/AdminCatalogClient";

export const dynamic = "force-dynamic";

export default async function AdminCatalogPage() {
  const cms = await getCmsSnapshot();
  return (
    <AdminCatalogClient
      initialProducts={cms.products}
      initialCategories={cms.categories}
    />
  );
}
