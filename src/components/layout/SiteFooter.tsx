import React from "react";
import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { CmsNavigation, CmsSiteSettings } from "@/lib/cms-types";
import { buildWhatsAppUrl } from "@/lib/format";
import { BrandLogo } from "@/components/layout/BrandLogo";

interface SiteFooterProps {
  siteSettings: CmsSiteSettings;
  navigation: CmsNavigation;
}

export function SiteFooter({ siteSettings, navigation }: SiteFooterProps) {
  const footerColumns = navigation.footerColumns || [];
  const telHref = `tel:${siteSettings.phone.replace(/[^\d+]/g, "")}`;
  const waHref =
    siteSettings.whatsappUrl ||
    buildWhatsAppUrl(
      `Hi ${siteSettings.brandName}! I would like to inquire about custom apparel or bulk orders.`,
      siteSettings.whatsappInternational
    );

  return (
    <footer className="dark-surface bg-navy-deep text-white">
      <div className="container-page py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-[1.35fr_0.9fr_0.9fr_1.1fr] lg:gap-8">
          {/* Col 1: Brand, Logo & Quick Contact */}
          <div className="min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-white"
            >
              <BrandLogo
                siteSettings={siteSettings}
                surface="dark"
                imageClassName="h-12 w-auto shrink-0 object-contain"
              />
            </Link>

            <p className="mt-3 max-w-sm text-sm leading-relaxed text-silver">
              {siteSettings.footerDescription}
            </p>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp min-h-[44px] px-4 text-xs sm:text-sm"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>WhatsApp {siteSettings.whatsapp}</span>
              </a>
              <a
                href={telHref}
                className="btn-ghost-light min-h-[44px] px-4 text-xs sm:text-sm"
              >
                <Phone className="h-4 w-4 shrink-0 text-sky-accent" aria-hidden="true" />
                <span>Call Workshop</span>
              </a>
            </div>
          </div>

          {/* Col 2 & Col 3: Dynamic CMS Footer Columns */}
          {footerColumns.map((col) => (
            <div key={col.id} className="min-w-0">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                {col.title}
              </h2>
              <ul className="mt-3 space-y-1">
                {(col.links || []).map((link) => (
                  <li key={`${col.id}-${link.href}-${link.label}`}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-[38px] items-center gap-2 text-sm text-silver transition-colors hover:text-sky-accent"
                    >
                      <span className="h-1 w-1 rounded-full bg-cobalt" aria-hidden="true" />
                      <span>{link.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Col 4: Get In Touch (Homagama Workshop) */}
          <div className="min-w-0">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Get In Touch
            </h2>
            <ul className="mt-3 space-y-3 text-sm text-silver">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-accent" aria-hidden="true" />
                <span>{siteSettings.address}</span>
              </li>
              <li>
                <a
                  href={telHref}
                  className="inline-flex items-center gap-2.5 text-silver transition-colors hover:text-white"
                >
                  <Phone className="h-4 w-4 shrink-0 text-sky-accent" aria-hidden="true" />
                  <span className="font-mono">{siteSettings.phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${siteSettings.email}`}
                  className="inline-flex items-center gap-2.5 text-silver transition-colors hover:text-white"
                >
                  <Mail className="h-4 w-4 shrink-0 text-sky-accent" aria-hidden="true" />
                  <span className="break-all">{siteSettings.email}</span>
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-sky-accent" aria-hidden="true" />
                <span>{siteSettings.openingHours}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Infinite Web Design Credit Bar */}
        <div className="mt-10 flex flex-col gap-3 border-t border-silver/20 pt-6 text-xs text-silver sm:flex-row sm:items-center sm:justify-between">
          <p>{siteSettings.copyrightText}</p>
          {siteSettings.footerCreditText && (
            <p>
              <a
                href={siteSettings.footerCreditUrl || "https://infiniteweb.dev/"}
                target="_blank"
                rel="noopener noreferrer"
                className="infinite-credit-badge font-semibold text-white underline decoration-silver/40 underline-offset-4 hover:text-sky-accent"
              >
                {siteSettings.footerCreditText}
              </a>
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
