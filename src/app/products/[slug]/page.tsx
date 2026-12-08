import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCmsSnapshot } from "@/lib/cms";
import { formatLkr } from "@/lib/format";
import {
  buildPageMetadata,
  getSiteUrl,
  sanitizeSeoText,
  toAbsoluteUrl,
} from "@/lib/seo";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import { ProductCard } from "@/components/product/ProductCard";

export const dynamic = "force-static";

export async function generateStaticParams() {
  const cms = await getCmsSnapshot();
  return cms.products
    .filter((p) => p.isVisible !== false)
    .map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cms = await getCmsSnapshot();
  const product = cms.products.find(
    (p) => p.slug === slug && p.isVisible !== false
  );
  if (!product) return {};

  const fallbackDesc = `${product.title} (${product.gsm}, ${product.fabric}). Starting from ${formatLkr(
    product.startingPriceLkr,
    cms.siteSettings.currencySymbol
  )}.`;

  return buildPageMetadata({
    cms,
    title: product.seoTitle || `${product.title} (${product.gsm})`,
    description: product.seoDescription || fallbackDesc,
    canonicalPath: `/products/${product.slug}`,
    imageUrl: product.imageUrl,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cms = await getCmsSnapshot();
  const product = cms.products.find((p) => p.slug === slug && p.isVisible !== false);

  if (!product) {
    notFound();
  }

  const category = cms.categories.find((c) => c.slug === product.categorySlug);
  const relatedProducts = cms.products
    .filter((p) => p.isVisible !== false && p.slug !== product.slug)
    .slice(0, 4);

  const siteUrl = getSiteUrl();
  const productImages = Array.from(
    new Set(
      [product.imageUrl, ...(product.galleryImages || [])]
        .map((img) => toAbsoluteUrl(siteUrl, img))
        .filter((img): img is string => Boolean(img))
    )
  );

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${siteUrl}/products/${product.slug}#product`,
    name: sanitizeSeoText(product.title),
    description: sanitizeSeoText(product.description || product.shortDescription),
    ...(productImages.length > 0 ? { image: productImages } : {}),
    sku: product.sku || product.id,
    brand: {
      "@type": "Brand",
      name: sanitizeSeoText(cms.siteSettings.brandName),
    },
    material: sanitizeSeoText(product.fabric),
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/products/${product.slug}`,
      priceCurrency: cms.siteSettings.currency || "LKR",
      price: String(product.startingPriceLkr),
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@id": `${siteUrl}/#organization`,
      },
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Shop", item: `${siteUrl}/shop` },
      {
        "@type": "ListItem",
        position: 3,
        name: sanitizeSeoText(category?.name || product.categorySlug),
        item: `${siteUrl}/shop/${product.categorySlug}`,
      },
      {
        "@type": "ListItem",
        position: 4,
        name: sanitizeSeoText(product.title),
        item: `${siteUrl}/products/${product.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="container-page py-6 lg:py-10">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs text-text-secondary"
        >
          <Link href="/" className="hover:text-cobalt hover:underline">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/shop" className="hover:text-cobalt hover:underline">
            Shop
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/shop/${product.categorySlug}`}
            className="hover:text-cobalt hover:underline"
          >
            {category?.name || product.categorySlug}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-navy-deep">{product.title}</span>
        </nav>

        <ProductDetailClient product={product} siteSettings={cms.siteSettings} />

        {relatedProducts.length > 0 && (
          <section className="mt-14 border-t border-border-subtle pt-10">
            <h2 className="text-h2 text-navy-deep">Related Apparel</h2>
            <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-6">
              {relatedProducts.map((rel) => (
                <ProductCard
                  key={rel.id}
                  product={rel}
                  currencySymbol={cms.siteSettings.currencySymbol}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
