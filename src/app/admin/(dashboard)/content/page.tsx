import React from "react";
import { getCmsSnapshot } from "@/lib/cms";
import { AdminContentClient } from "@/components/admin/AdminContentClient";

export const dynamic = "force-static";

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
