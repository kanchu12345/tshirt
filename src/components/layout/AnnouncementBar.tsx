import React from "react";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { CmsNavigation, CmsSiteSettings } from "@/lib/cms-types";

interface AnnouncementBarProps {
  siteSettings: CmsSiteSettings;
  navigation: CmsNavigation;
}

export function AnnouncementBar({ siteSettings, navigation }: AnnouncementBarProps) {
  const visibleUtilityLinks = (navigation.utilityLinks || []).filter(
    (item) => item.isVisible !== false
  );
  const telHref = `tel:${siteSettings.phone.replace(/[^\d+]/g, "")}`;

  return (
    <div className="dark-surface border-b border-silver/25 bg-navy-deep text-text-onInk">
      {/* Mobile / Tablet Compact Utility Strip (<1024px) */}
      <div className="container-page flex h-9 items-center justify-between gap-2 text-xs lg:hidden">
        <a
          href={telHref}
          className="inline-flex min-h-[36px] items-center gap-1.5 font-mono text-[11px] font-medium text-white hover:text-sky-accent"
        >
          <Phone className="h-3.5 w-3.5 shrink-0 text-sky-accent" aria-hidden="true" />
          <span>{siteSettings.whatsapp}</span>
        </a>

        <p className="truncate text-[11px] font-medium text-silver">
          {siteSettings.announcementBar.mobileCompact || siteSettings.announcementBar.primary}
        </p>

        {siteSettings.whatsappUrl && (
          <a
            href={siteSettings.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm text-accent-whatsapp hover:bg-white/10"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
      </div>

      {/* Desktop Top Utility Bar (>=1024px) */}
      <div className="container-page hidden h-10 items-center justify-between gap-4 text-xs lg:flex">
        {/* Left: Phone + Email */}
        <div className="flex items-center gap-4">
          <a
            href={telHref}
            className="inline-flex items-center gap-1.5 font-mono text-[12px] font-medium text-white transition-colors hover:text-sky-accent"
          >
            <Phone className="h-3.5 w-3.5 shrink-0 text-sky-accent" aria-hidden="true" />
            <span>{siteSettings.phone}</span>
          </a>
          <a
            href={`mailto:${siteSettings.email}`}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-silver transition-colors hover:text-white"
          >
            <Mail className="h-3.5 w-3.5 shrink-0 text-sky-accent" aria-hidden="true" />
            <span>{siteSettings.email}</span>
          </a>
        </div>

        {/* Center: Brand Location Tag */}
        <div className="hidden items-center gap-1.5 text-[12px] font-medium text-silver xl:flex">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-sky-accent" aria-hidden="true" />
          <span className="truncate">
            {siteSettings.brandName} · {siteSettings.address}
          </span>
        </div>

        {/* Right: Utility Links + Social Icons */}
        <div className="flex items-center gap-3">
          <nav aria-label="Utility Navigation" className="flex items-center gap-3">
            {visibleUtilityLinks.map((link) => (
              <Link
                key={link.id}
                href={link.href}
                className="text-[12px] font-medium text-silver transition-colors hover:text-sky-accent"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 border-l border-silver/25 pl-3">
            {siteSettings.socialLinks?.facebook && (
              <a
                href={siteSettings.socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="inline-flex h-6 w-6 items-center justify-center rounded-sm text-[11px] font-bold text-silver transition-colors hover:bg-white/10 hover:text-sky-accent"
              >
                f
              </a>
            )}
            {siteSettings.socialLinks?.instagram && (
              <a
                href={siteSettings.socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="inline-flex h-6 w-6 items-center justify-center rounded-sm text-[11px] font-bold text-silver transition-colors hover:bg-white/10 hover:text-sky-accent"
              >
                IG
              </a>
            )}
            {siteSettings.whatsappUrl && (
              <a
                href={siteSettings.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="inline-flex h-6 w-6 items-center justify-center rounded-sm text-accent-whatsapp transition-colors hover:bg-white/10"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
