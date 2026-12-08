import React from "react";
import { getCmsSnapshot } from "@/lib/cms";
import { AdminContentClient } from "@/components/admin/AdminContentClient";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const cms = await getCmsSnapshot();
  return (
    <AdminContentClient
      initialClients={cms.clientLogos}
      initialTestimonials={cms.testimonials}
      initialFaqs={cms.faqs}
    />
  );
}
