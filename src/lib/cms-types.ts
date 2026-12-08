export interface CmsSocialLinks {
  facebook: string;
  instagram: string;
  whatsapp: string;
  tiktok?: string;
}

export interface CmsAnnouncementBar {
  primary: string;
  secondary: string;
  mobileCompact: string;
}

export interface CmsShippingConfig {
  freeThresholdLkr: number;
  colomboFeeLkr: number;
  outstationFeeLkr: number;
  colomboTimeline: string;
  outstationTimeline: string;
  internationalNote: string;
}

export interface CmsSeoDefaults {
  title: string;
  description: string;
  ogImageUrl: string;
  authorName: string;
  authorUrl: string;
}

export interface CmsBankDetails {
  accountName: string;
  bank: string;
  branch: string;
  accountNumber: string;
  note?: string;
}

export interface CmsSiteSettings {
  brandName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  whatsappRaw: string;
  whatsappInternational: string;
  whatsappUrl: string;
  email: string;
  address: string;
  city: string;
  province: string;
  country: string;
  openingHours: string;
  pickupNote: string;
  socialLinks: CmsSocialLinks;
  announcementBar: CmsAnnouncementBar;
  headerCtaText: string;
  headerCtaHref: string;
  footerDescription: string;
  footerCreditText: string;
  footerCreditUrl: string;
  copyrightText: string;
  logoImageUrl: string;
  logoAlt: string;
  faviconUrl: string;
  currency: string;
  currencySymbol: string;
  shipping: CmsShippingConfig;
  seoDefaults: CmsSeoDefaults;
  bankDetails?: CmsBankDetails;
}

export interface CmsNavUtilityLink {
  id: string;
  label: string;
  href: string;
  isVisible?: boolean;
}

export interface CmsNavSubcategory {
  label: string;
  slug: string;
  href: string;
}

export interface CmsNavCategory {
  id: string;
  label: string;
  slug: string;
  href: string;
  isVisible?: boolean;
  subcategories: CmsNavSubcategory[];
}

export interface CmsLinkItem {
  label: string;
  href: string;
}

export interface CmsFooterColumn {
  id: string;
  title: string;
  links: CmsLinkItem[];
}

export interface CmsNavigation {
  utilityLinks: CmsNavUtilityLink[];
  mainCategories: CmsNavCategory[];
  ctaButton: CmsLinkItem;
  mobileQuickCta: CmsLinkItem;
  footerColumns: CmsFooterColumn[];
}

export interface CmsHeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  imageUrl: string;
  imageAlt: string;
  displayOrder?: number;
  isVisible?: boolean;
}

export interface CmsMobilePromoCard {
  id: string;
  eyebrow?: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string;
  imageAlt: string;
  displayOrder?: number;
  isVisible?: boolean;
}

export interface CmsWelcomeAboutSection {
  eyebrow: string;
  heading: string;
  subheading: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  primaryImageUrl: string;
  primaryImageAlt: string;
  secondaryImageUrl: string;
  secondaryImageAlt: string;
  isVisible?: boolean;
}

export interface CmsSectionHeading {
  eyebrow: string;
  heading: string;
  subtitle?: string;
  subheading?: string;
  ctaLabel?: string;
  ctaHref?: string;
  isVisible?: boolean;
}

export interface CmsTrustPillarItem {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface CmsTrustPillarsSection {
  eyebrow: string;
  heading: string;
  isVisible?: boolean;
  items: CmsTrustPillarItem[];
}

export interface CmsBannerSection {
  eyebrow: string;
  heading: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  whatsappCtaLabel?: string;
  whatsappHref?: string;
  backgroundImageUrl: string;
  backgroundImageAlt: string;
  isVisible?: boolean;
}

export interface CmsHomeSections {
  welcomeAbout: CmsWelcomeAboutSection;
  categoriesHeading: CmsSectionHeading;
  featuredProducts: CmsSectionHeading;
  trustPillars: CmsTrustPillarsSection;
  midPageCtaBanner: CmsBannerSection;
  valueCustomers: CmsSectionHeading;
  testimonials: CmsSectionHeading;
  quoteBanner: CmsBannerSection;
}

export interface CmsCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  subcategories: string[];
  displayOrder: number;
  seoTitle?: string;
  seoDescription?: string;
  isVisible?: boolean;
}

export interface CmsProductColor {
  name: string;
  hex: string;
  imageUrl?: string;
  stockBySize?: Record<string, number>;
}

export interface CmsProduct {
  id: string;
  slug: string;
  sku?: string;
  title: string;
  categorySlug: string;
  shortDescription: string;
  description: string;
  fabric: string;
  gsm: string;
  fit?: string;
  moq: number;
  startingPriceLkr: number;
  compareAtPriceLkr?: number | null;
  badge?: string | null;
  printMethods: string[];
  colors: CmsProductColor[];
  sizes: string[];
  imageUrl: string;
  imageAlt: string;
  galleryImages: string[];
  featured: boolean;
  isVisible?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CmsClientLogo {
  id: string;
  name: string;
  industry: string;
  imageUrl: string;
  alt: string;
  href?: string;
  displayOrder?: number;
}

export interface CmsTestimonial {
  id: string;
  authorName: string;
  role: string;
  company: string;
  location: string;
  rating: number;
  headline: string;
  quote: string;
  avatarUrl: string;
  featured: boolean;
  displayOrder?: number;
}

export interface CmsFaq {
  id: string;
  category: string;
  question: string;
  answer: string;
  displayOrder: number;
  isFeaturedOnHome?: boolean;
}

export interface CmsAboutPage {
  eyebrow: string;
  heading: string;
  subtitle: string;
  bannerImageUrl: string;
  bannerImageAlt: string;
  introTitle: string;
  introParagraphs: string[];
  capabilities: Array<{ title: string; description: string }>;
  processSteps: Array<{ step: string; title: string; description: string }>;
  locationHighlight: {
    title: string;
    address: string;
    hours: string;
    ctaLabel: string;
    ctaHref: string;
  };
}

export interface CmsContactPage {
  eyebrow: string;
  heading: string;
  subtitle: string;
  bannerImageUrl: string;
  bannerImageAlt: string;
  formHeading: string;
  formSubheading: string;
  submitLabel: string;
  contactDetailsHeading: string;
  mapDirectionsUrl: string;
  mapEmbedQuery: string;
  topicOptions: Array<{ value: string; label: string }>;
}

export interface CmsPrintMethodSummary {
  id: string;
  name: string;
  bestFor: string;
  moq: string;
  note: string;
  sampleImageUrl?: string;
  sampleImageAlt?: string;
}

export interface CmsCustomOrdersPage {
  eyebrow: string;
  heading: string;
  subtitle: string;
  bannerImageUrl: string;
  bannerImageAlt: string;
  introCopy: string;
  printMethodsSummary: CmsPrintMethodSummary[];
  bulkTiersNote: string;
  formHeading: string;
  formSubheading: string;
  submitLabel: string;
  quantityRanges: string[];
}

export interface CmsGetAQuotePage {
  eyebrow: string;
  heading: string;
  subtitle: string;
  bannerImageUrl: string;
  bannerImageAlt: string;
  formHeading: string;
  formSubheading: string;
  submitLabel: string;
  sidebarHeading: string;
  sidebarBody: string;
}

export interface CmsFaqPage {
  eyebrow: string;
  heading: string;
  subtitle: string;
  bannerImageUrl: string;
  bannerImageAlt: string;
  filterCategories: string[];
  bottomCtaTitle: string;
  bottomCtaBody: string;
  bottomCtaLabel: string;
  bottomCtaHref: string;
}

export interface CmsGalleryItem {
  id: string;
  title: string;
  category: string;
  printMethod: string;
  clientType: string;
  imageUrl: string;
  alt: string;
}

export interface CmsGalleryPage {
  eyebrow: string;
  heading: string;
  subtitle: string;
  bannerImageUrl: string;
  bannerImageAlt: string;
  filterTags: string[];
  items: CmsGalleryItem[];
}

export interface CmsSizeGuideMeasurementRow {
  size: string;
  chest: number;
  length: number;
  shoulder: number;
}

export interface CmsSizeGuideTable {
  id: string;
  title: string;
  note: string;
  columns: [string, string, string, string];
  cm: CmsSizeGuideMeasurementRow[];
  in: CmsSizeGuideMeasurementRow[];
}

export interface CmsSizeGuidePage {
  eyebrow: string;
  heading: string;
  subtitle: string;
  flatLayTip: string;
  garmentVsBodyNote: string;
  exchangeReassurance: string;
  tables: CmsSizeGuideTable[];
}

export interface CmsPagesContent {
  about: CmsAboutPage;
  contact: CmsContactPage;
  customOrders: CmsCustomOrdersPage;
  getAQuote: CmsGetAQuotePage;
  faq: CmsFaqPage;
  gallery: CmsGalleryPage;
  sizeGuide?: CmsSizeGuidePage;
}

export type CmsMediaSourceType = "upload" | "external_url" | "seed";

export interface CmsMediaAsset {
  id: string;
  url: string;
  filename: string;
  sourceType: CmsMediaSourceType;
  mimeType: string;
  sizeBytes?: number;
  width?: number;
  height?: number;
  alt: string;
  createdAt: string;
  usedIn?: string[];
}

export interface CmsSnapshot {
  schemaVersion: string;
  updatedAt?: string;
  siteSettings: CmsSiteSettings;
  navigation: CmsNavigation;
  heroSlides: CmsHeroSlide[];
  mobilePromoCards: CmsMobilePromoCard[];
  homeSections: CmsHomeSections;
  categories: CmsCategory[];
  products: CmsProduct[];
  clientLogos: CmsClientLogo[];
  testimonials: CmsTestimonial[];
  faqs: CmsFaq[];
  pages: CmsPagesContent;
  mediaLibrary: CmsMediaAsset[];
}

export type InquiryType = "quote" | "contact";

export type InquiryStatus =
  | "NEW"
  | "REVIEWING"
  | "QUOTED"
  | "IN_PRODUCTION"
  | "RESPONDED"
  | "COMPLETED"
  | "CANCELLED";

export interface InquiryEstimate {
  unitLowLkr: number;
  unitHighLkr: number;
  totalLowLkr: number;
  totalHighLkr: number;
  discountPercent: number;
  turnaroundLabel: string;
}

export interface InquiryRecord {
  id: string;
  referenceNumber: string;
  type: InquiryType;
  status: InquiryStatus;
  name: string;
  phone: string;
  email?: string;
  company?: string;
  // Contact-specific fields
  topic?: string;
  orderId?: string;
  // Quote-specific fields
  category?: string;
  garmentStyle?: string;
  printMethod?: string;
  placements?: string[];
  quantity?: number;
  quantityRange?: string;
  productSlug?: string;
  targetDate?: string;
  deliveryCity?: string;
  needsDesignHelp?: boolean;
  artworkUrl?: string;
  sizeBreakdown?: Record<string, number>;
  estimate?: InquiryEstimate;
  message: string;
  adminNotes?: string;
  whatsappSummaryUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminSessionPayload {
  sub: string;
  role: "admin";
  iat: number;
  exp: number;
}
