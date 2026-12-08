"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import type { CmsGalleryItem, CmsGalleryPage } from "@/lib/cms-types";
import { CmsImage } from "@/components/ui/CmsImage";

interface GalleryPageClientProps {
  gallery: CmsGalleryPage;
}

export function GalleryPageClient({ gallery }: GalleryPageClientProps) {
  const tags =
    gallery.filterTags && gallery.filterTags.length > 0
      ? gallery.filterTags
      : ["All", ...Array.from(new Set(gallery.items.map((i) => i.category)))];

  const [activeTag, setActiveTag] = useState(tags[0] || "All");
  const [lightboxItem, setLightboxItem] = useState<CmsGalleryItem | null>(null);

  const filteredItems = useMemo(() => {
    if (!activeTag || activeTag === "All") return gallery.items;
    return gallery.items.filter((i) => i.category === activeTag);
  }, [gallery.items, activeTag]);

  return (
    <div>
      <section className="dark-surface relative overflow-hidden bg-navy py-10 text-white lg:py-14">
        {gallery.bannerImageUrl && (
          <div className="absolute inset-0 opacity-20">
            <CmsImage
              src={gallery.bannerImageUrl}
              alt={gallery.bannerImageAlt || gallery.heading}
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <div className="container-page relative z-10 max-w-3xl">
          <span className="bb-eyebrow-dark inline-flex rounded-full px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider">
            {gallery.eyebrow}
          </span>
          <h1 className="text-h1 mt-3 text-white">{gallery.heading}</h1>
          <p className="text-body-lg mt-2 text-[#E2E8F0]">{gallery.subtitle}</p>
        </div>
      </section>

      <div className="container-page py-10 lg:py-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(tag)}
                className={`min-h-[40px] rounded-sm px-4 text-xs font-bold uppercase tracking-wider transition-colors sm:text-sm ${
                  activeTag === tag
                    ? "bg-cobalt text-white"
                    : "border border-border-subtle bg-ice text-navy-deep hover:border-cobalt"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
          <Link href="/get-a-quote" className="btn-primary px-5 text-xs sm:text-sm">
            Request Similar Batch
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxItem(item)}
              className="group flex flex-col overflow-hidden rounded-md border border-border-subtle bg-white text-left transition-all hover:border-cobalt hover:shadow-card-hover"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-ice">
                <CmsImage
                  src={item.imageUrl}
                  alt={item.alt || item.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute left-2.5 top-2.5 rounded-sm bg-navy-deep/90 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-sky-accent">
                  {item.category}
                </span>
              </div>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <h2 className="font-display text-base font-bold text-navy-deep group-hover:text-cobalt">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-xs font-semibold text-cobalt">{item.printMethod}</p>
                </div>
                <p className="mt-3 border-t border-border-subtle pt-2.5 text-xs text-text-muted">
                  {item.clientType}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
        >
          <button
            type="button"
            aria-label="Close preview"
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 bg-navy-deep/75 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-lg bg-white shadow-drawer">
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Close preview"
              className="absolute right-3 top-3 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-navy-deep/80 text-white hover:bg-cobalt"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="aspect-[4/3] w-full bg-ice">
              <CmsImage
                src={lightboxItem.imageUrl}
                alt={lightboxItem.alt || lightboxItem.title}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-5">
              <span className="font-mono text-xs font-bold uppercase text-cobalt">
                {lightboxItem.category} · {lightboxItem.printMethod}
              </span>
              <h3 className="mt-1 font-display text-xl font-bold text-navy-deep">
                {lightboxItem.title}
              </h3>
              <p className="mt-1 text-sm text-text-secondary">{lightboxItem.clientType}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
