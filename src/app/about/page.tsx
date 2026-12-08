import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2, Clock, MapPin } from "lucide-react";
import { getCmsSnapshot } from "@/lib/cms";
import { buildPageMetadata } from "@/lib/seo";
import { CmsImage } from "@/components/ui/CmsImage";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCmsSnapshot();
  return buildPageMetadata({
    cms,
    title: cms.pages.about.heading,
    description: cms.pages.about.subtitle,
    canonicalPath: "/about",
    imageUrl: cms.pages.about.bannerImageUrl,
  });
}

export default async function AboutPage() {
  const cms = await getCmsSnapshot();
  const { about } = cms.pages;

  return (
    <div>
      {/* Navy Banner */}
      <section className="dark-surface relative overflow-hidden bg-navy py-12 text-white lg:py-16">
        {about.bannerImageUrl && (
          <div className="absolute inset-0 opacity-20">
            <CmsImage
              src={about.bannerImageUrl}
              alt={about.bannerImageAlt || about.heading}
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <div className="container-page relative z-10 max-w-3xl">
          <span className="bb-eyebrow-dark inline-flex rounded-full px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider">
            {about.eyebrow}
          </span>
          <h1 className="text-h1 mt-3 text-white">{about.heading}</h1>
          <p className="text-body-lg mt-3 text-[#E2E8F0]">{about.subtitle}</p>
        </div>
      </section>

      <div className="container-page py-12 lg:py-16">
        {/* Story Split */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h2 className="text-h2 text-navy-deep">{about.introTitle}</h2>
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-text-secondary sm:text-base">
              {(about.introParagraphs || []).map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-md border border-border-subtle bg-ice shadow-card">
            <div className="aspect-[4/3]">
              <CmsImage
                src={about.bannerImageUrl}
                alt={about.bannerImageAlt || about.introTitle}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Capabilities */}
        <section className="mt-14">
          <h2 className="text-h2 text-navy-deep">Production Capabilities</h2>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(about.capabilities || []).map((cap) => (
              <div
                key={cap.title}
                className="rounded-md border border-border-subtle bg-white p-5 shadow-card"
              >
                <CheckCircle2 className="h-5 w-5 text-cobalt" aria-hidden="true" />
                <h3 className="mt-3 font-display text-base font-bold text-navy-deep">
                  {cap.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                  {cap.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Process Steps */}
        <section className="mt-14 rounded-md bg-ice p-6 sm:p-8 lg:p-10">
          <h2 className="text-h2 text-navy-deep">How Your Order Is Produced</h2>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(about.processSteps || []).map((step) => (
              <div
                key={step.step}
                className="rounded-md border border-border-subtle bg-white p-5"
              >
                <span className="inline-block rounded-sm bg-navy-deep px-2.5 py-1 font-mono text-xs font-bold text-sky-accent">
                  STEP {step.step}
                </span>
                <h3 className="mt-3 font-display text-base font-bold text-navy-deep">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-text-secondary sm:text-sm">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Location Highlight */}
        {about.locationHighlight && (
          <section className="dark-surface mt-12 rounded-md border-l-4 border-sky-accent bg-navy p-6 text-white sm:p-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-h2 text-white">{about.locationHighlight.title}</h2>
                <div className="mt-3 space-y-1.5 text-sm text-[#E2E8F0]">
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-sky-accent" aria-hidden="true" />
                    <span>{about.locationHighlight.address}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-sky-accent" aria-hidden="true" />
                    <span>{about.locationHighlight.hours}</span>
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href={about.locationHighlight.ctaHref} className="btn-white px-6">
                  <span>{about.locationHighlight.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/shop" className="btn-ghost-light px-6">
                  Browse Catalog
                </Link>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
