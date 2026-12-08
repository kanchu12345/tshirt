import React from "react";
import { listMediaAssets } from "@/lib/cms";
import { AdminMediaClient } from "@/components/admin/AdminMediaClient";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const assets = await listMediaAssets();
  return <AdminMediaClient initialAssets={assets} />;
}
