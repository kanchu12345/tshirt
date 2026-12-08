import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { getCmsSnapshot } from "@/lib/cms";
import {
  DEFAULT_AUTHOR_NAME,
  DEFAULT_AUTHOR_URL,
  getMetadataBaseUrl,
  getSiteUrl,
  sanitizeSeoText,
  toAbsoluteUrl,
} from "@/lib/seo";
import { StoreProvider } from "@/context/StoreContext";
import { StorefrontShell } from "@/components/layout/StorefrontShell";

export const dynamic = "force-dynamic";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#06142B",
};

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCmsSnapshot();
  const { siteSettings } = cms;
  const baseUrl = getMetadataBaseUrl();
  const siteUrl = getSiteUrl();

  const brandName = sanitizeSeoText(siteSettings.brandName || "Thread & Stitch");
  const defaultTitle = sanitizeSeoText(
    siteSettings.seoDefaults?.title || brandName
  );
  const defaultDescription = sanitizeSeoText(
    siteSettings.seoDefaults?.description || siteSettings.tagline
  );
  const authorName = sanitizeSeoText(
    siteSettings.seoDefaults?.authorName || DEFAULT_AUTHOR_NAME
  );
  const authorUrl =
    siteSettings.seoDefaults?.authorUrl ||
    siteSettings.footerCreditUrl ||
    DEFAULT_AUTHOR_URL;
  const ogImage = toAbsoluteUrl(siteUrl, siteSettings.seoDefaults?.ogImageUrl);

  return {
    metadataBase: baseUrl,
    title: {
      default: defaultTitle,
      template: `%s | ${brandName}`,
    },
    description: defaultDescription,
    authors: [{ name: authorName, url: authorUrl }],
    creator: authorName,
    publisher: brandName,
    icons: siteSettings.faviconUrl
      ? {
          icon: siteSettings.faviconUrl,
        }
      : undefined,
    openGraph: {
      type: "website",
      locale: "en_LK",
      siteName: brandName,
      url: siteUrl,
      title: defaultTitle,
      description: defaultDescription,
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: defaultTitle,
      description: defaultDescription,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cms = await getCmsSnapshot();
  const { siteSettings } = cms;
  const siteUrl = getSiteUrl();

  const brandName = sanitizeSeoText(siteSettings.brandName || "Thread & Stitch");
  const authorName = sanitizeSeoText(
    siteSettings.seoDefaults?.authorName || DEFAULT_AUTHOR_NAME
  );
  const authorUrl =
    siteSettings.seoDefaults?.authorUrl ||
    siteSettings.footerCreditUrl ||
    DEFAULT_AUTHOR_URL;

  const visiblePrices = cms.products
    .filter((p) => p.isVisible !== false && typeof p.startingPriceLkr === "number")
    .map((p) => p.startingPriceLkr);
  const currencyCode = siteSettings.currency || "LKR";
  const priceRange =
    visiblePrices.length > 0
      ? `${currencyCode} ${Math.min(...visiblePrices)} - ${currencyCode} ${Math.max(
          ...visiblePrices
        )}`
      : `${currencyCode} 890 - ${currencyCode} 5500`;

  const sameAs = [
    siteSettings.socialLinks?.facebook,
    siteSettings.socialLinks?.instagram,
    siteSettings.socialLinks?.tiktok,
  ].filter((link): link is string => Boolean(link && link.trim()));

  const logoUrl = toAbsoluteUrl(siteUrl, siteSettings.logoImageUrl);
  const primaryImageUrl = toAbsoluteUrl(
    siteUrl,
    siteSettings.seoDefaults?.ogImageUrl || siteSettings.logoImageUrl
  );

  const structuredDataJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["ClothingStore", "LocalBusiness", "Organization"],
        "@id": `${siteUrl}/#organization`,
        name: brandName,
        url: siteUrl,
        ...(logoUrl ? { logo: logoUrl } : {}),
        ...(primaryImageUrl ? { image: primaryImageUrl } : {}),
        description: sanitizeSeoText(
          siteSettings.footerDescription || siteSettings.tagline
        ),
        telephone: siteSettings.phone,
        email: siteSettings.email,
        priceRange,
        currenciesAccepted: currencyCode,
        paymentAccepted: "Cash, Bank Transfer, Card",
        openingHours: "Mo-Sa 09:00-18:30",
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
            ],
            opens: "09:00",
            closes: "18:30",
          },
        ],
        address: {
          "@type": "PostalAddress",
          streetAddress: sanitizeSeoText(
            siteSettings.address || "Galwila Road, Homagama, Sri Lanka"
          ),
          addressLocality: sanitizeSeoText(siteSettings.city || "Homagama"),
          addressRegion: sanitizeSeoText(
            siteSettings.province || "Western Province"
          ),
          addressCountry: "LK",
        },
        areaServed: {
          "@type": "Country",
          name: sanitizeSeoText(siteSettings.country || "Sri Lanka"),
        },
        ...(sameAs.length > 0 ? { sameAs } : {}),
        contactPoint: {
          "@type": "ContactPoint",
          telephone: siteSettings.phone,
          contactType: "customer service",
          areaServed: "LK",
          availableLanguage: ["en", "si", "ta"],
        },
        creator: {
          "@type": "Organization",
          name: authorName,
          url: authorUrl,
        },
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: brandName,
        description: sanitizeSeoText(
          siteSettings.seoDefaults?.description || siteSettings.tagline
        ),
        inLanguage: "en-LK",
        publisher: {
          "@id": `${siteUrl}/#organization`,
        },
        creator: {
          "@type": "Organization",
          name: authorName,
          url: authorUrl,
        },
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteUrl}/shop?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <html
      lang="en-LK"
      className={`${plusJakarta.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-canvas font-sans text-text-primary antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredDataJsonLd) }}
        />
        <StoreProvider>
          <StorefrontShell cms={cms}>{children}</StorefrontShell>
        </StoreProvider>
      </body>
    </html>
  );
}
