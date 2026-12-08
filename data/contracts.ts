/**
 * Canonical Data Contracts & Constants — Ceylon Tee Co.
 *
 * Shared TypeScript types for both Backend API route handlers and Frontend UI.
 * All monetary amounts are represented as non-negative integer LKR (Sri Lankan Rupees).
 */

export const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const;
export type SizeCode = (typeof SIZE_ORDER)[number];

export type FitType = 'Regular' | 'Oversized' | 'Boxy';

export type CategorySlug = 'oversized' | 'graphic' | 'essentials' | 'bundles';

export type PaymentMethod = 'COD' | 'BANK_TRANSFER' | 'PAYHERE_READY';

export type OrderStatus =
  | 'PENDING_CONFIRMATION'
  | 'CONFIRMED'
  | 'AWAITING_BANK_SLIP'
  | 'PAYMENT_PENDING'
  | 'PAID'
  | 'DISPATCHED'
  | 'CANCELLED';

export type DeliveryZone = 'COLOMBO' | 'OUTSTATION';

export const SRI_LANKA_DISTRICTS = [
  'Colombo',
  'Gampaha',
  'Kalutara',
  'Kandy',
  'Matale',
  'Nuwara Eliya',
  'Galle',
  'Matara',
  'Hambantota',
  'Jaffna',
  'Kilinochchi',
  'Mannar',
  'Vavuniya',
  'Mullaitivu',
  'Batticaloa',
  'Ampara',
  'Trincomalee',
  'Kurunegala',
  'Puttalam',
  'Anuradhapura',
  'Polonnaruwa',
  'Badulla',
  'Moneragala',
  'Ratnapura',
  'Kegalle',
] as const;

export type SriLankaDistrict = (typeof SRI_LANKA_DISTRICTS)[number];

export type PrintMethod = 'DTF' | 'SCREEN_PRINT' | 'EMBROIDERY';

export type PrintPlacement =
  | 'LEFT_CHEST'
  | 'FULL_FRONT'
  | 'FULL_BACK'
  | 'SLEEVE_LEFT'
  | 'SLEEVE_RIGHT';

export type GarmentStyleId =
  | 'everyday-180'
  | 'midweight-200'
  | 'oversized-220'
  | 'heavyweight-240'
  | 'polo-220';

export type ContactTopic =
  | 'ORDER_STATUS'
  | 'SIZE_EXCHANGE'
  | 'CUSTOM_BULK'
  | 'GENERAL';

export type ProductSortOption =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'newest';

// ---------------------------------------------------------------------------
// Validation & Pricing Constants (Sri Lanka Defaults)
// ---------------------------------------------------------------------------

/**
 * Matches Sri Lankan mobile numbers in local 07X format (e.g., 0741134881),
 * optional spaces/dashes (074 113 4881, 074-113-4881), or +94 / 94 prefix.
 */
export const SL_MOBILE_INPUT_REGEX =
  /^(?:(?:\+?94|0)7(?:0|1|2|4|5|6|7|8))[\s-]?\d{3}[\s-]?\d{4}$/;

/** Normalized local 10-digit Sri Lanka mobile regex (e.g., 0741134881). */
export const SL_MOBILE_CANONICAL_REGEX = /^07[01245678]\d{7}$/;

export const FREE_DELIVERY_THRESHOLD_LKR = 7500;
export const COLOMBO_DELIVERY_FEE_LKR = 350;
export const OUTSTATION_DELIVERY_FEE_LKR = 550;

export const WHATSAPP_NUMBER_LOCAL = '0741134881';
export const WHATSAPP_NUMBER_DISPLAY = '074 113 4881';
export const WHATSAPP_NUMBER_INTL = '94741134881';

// ---------------------------------------------------------------------------
// Catalog & Product Models
// ---------------------------------------------------------------------------

export type SizeStock = Record<SizeCode, number>;

export interface ColorVariant {
  id: string;
  name: string;
  hex: string;
  primaryImage: string;
  images: string[];
  sizeStock: SizeStock;
  isDefault?: boolean;
}

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  category: string;
  categorySlug: CategorySlug;
  fit: FitType;
  gsm: number;
  gsmLabel: string;
  fabricComposition: string;
  priceLkr: number;
  compareAtPriceLkr: number | null;
  badge: string | null;
  shortCardCopy: string;
  description: string;
  fitNotes: string;
  careInstructions: string;
  modelWearNote: string;
  highlights: string[];
  colors: ColorVariant[];
  sizes: SizeCode[];
  isBestseller: boolean;
  isFeatured: boolean;
  isBundle: boolean;
  bundleCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryMeta {
  id: CategorySlug;
  slug: CategorySlug;
  name: string;
  badge: string;
  shortDescription: string;
  gsmRange: string;
  minPriceLkr: number;
  ctaLabel: string;
  href: string;
}

// ---------------------------------------------------------------------------
// Size Guide Models
// ---------------------------------------------------------------------------

export interface SizeMeasurementRow {
  size: SizeCode;
  chest: number;
  length: number;
  shoulder: number;
}

export interface SizeGuideTable {
  fitKey: 'oversized' | 'regular';
  title: string;
  note: string;
  columns: [string, string, string, string];
  cm: SizeMeasurementRow[];
  in: SizeMeasurementRow[];
}

export interface SizeGuideData {
  flatLayTip: string;
  garmentVsBodyNote: string;
  exchangeReassurance: string;
  tables: {
    oversized: SizeGuideTable;
    regular: SizeGuideTable;
  };
}

// ---------------------------------------------------------------------------
// Cart & Checkout Order Models
// ---------------------------------------------------------------------------

export interface CartItem {
  productId: string;
  sku: string;
  slug: string;
  name: string;
  colorId: string;
  colorName: string;
  colorHex: string;
  size: SizeCode;
  quantity: number;
  unitPriceLkr: number;
  lineTotalLkr: number;
  image: string;
  gsmLabel: string;
  fit: FitType;
}

export interface CartSummary {
  items: CartItem[];
  itemCount: number;
  subtotalLkr: number;
  freeDeliveryThresholdLkr: number;
  remainingForFreeDeliveryLkr: number;
  qualifiesForFreeDelivery: boolean;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  email?: string;
  streetAddress: string;
  city: string;
  district: SriLankaDistrict;
  notes?: string;
}

export interface OrderLineInput {
  productId: string;
  colorId: string;
  size: SizeCode;
  quantity: number;
}

export interface CheckoutOrderRequest {
  items: OrderLineInput[];
  customer: ShippingAddress;
  paymentMethod: PaymentMethod;
  source?: 'WEB_CHECKOUT' | 'WHATSAPP_BRIDGE';
}

export interface BankTransferDetails {
  accountName: string;
  bank: string;
  branch: string;
  accountNumber: string;
  reference: string;
  note: string;
}

export interface PayHereCheckoutInit {
  enabled: boolean;
  sandbox: boolean;
  checkoutUrl: string;
  merchantId: string | null;
  orderId: string;
  amount: string;
  currency: 'LKR';
  hash: string | null;
  note: string;
}

export interface CheckoutOrder {
  orderId: string;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  items: CartItem[];
  subtotalLkr: number;
  deliveryZone: DeliveryZone;
  deliveryFeeLkr: number;
  totalLkr: number;
  freeDeliveryApplied: boolean;
  currency: 'LKR';
  customer: ShippingAddress;
  whatsappSummaryUrl: string;
  bankTransferDetails?: BankTransferDetails;
  payherePayload?: PayHereCheckoutInit | null;
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Custom & Bulk Printing Models
// ---------------------------------------------------------------------------

export interface GarmentStyleConfig {
  id: GarmentStyleId;
  name: string;
  gsm: number;
  gsmLabel: string;
  fit: FitType | 'Polo';
  baseBlankLkr: number;
}

export interface PrintMethodConfig {
  id: PrintMethod;
  label: string;
  badge: string;
  minQty: number;
  recommendedBulkMoq: number;
  basePrintUnitLkr: number;
  setupFeePerColorLkr: number;
  extraColorUnitLkr: number;
  maxColors: number;
  turnaroundDaysMin: number;
  turnaroundDaysMax: number;
  turnaroundLabel: string;
}

export interface PrintTierDisplayRow {
  minQty: number;
  maxQty: number | null;
  rangeLabel: string;
  recommendedMethod: string;
  estimatedUnitPriceLabel: string;
  turnaround: string;
  note: string;
}

export interface ArtworkMetadata {
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  storageKey?: string;
}

export interface CustomBulkQuoteRequest {
  garmentStyleId: GarmentStyleId;
  printMethod: PrintMethod;
  quantity: number;
  screenColorCount?: number;
  placements: PrintPlacement[];
  artwork?: ArtworkMetadata;
  needsDesignHelp: boolean;
  targetDate?: string;
  deliveryCity: string;
  contactName: string;
  phone: string;
  email?: string;
  notes?: string;
  sizeBreakdown?: Partial<Record<SizeCode, number>>;
}

export interface CustomBulkEstimateBreakdown {
  garmentStyleId: GarmentStyleId;
  printMethod: PrintMethod;
  quantity: number;
  placements: PrintPlacement[];
  screenColorCount: number;
  blankUnitLkr: number;
  printUnitLkr: number;
  setupFeeTotalLkr: number;
  volumeDiscountRate: number;
  estimatedUnitLowLkr: number;
  estimatedUnitHighLkr: number;
  estimatedTotalLowLkr: number;
  estimatedTotalHighLkr: number;
  turnaroundDaysMin: number;
  turnaroundDaysMax: number;
  turnaroundLabel: string;
  moqValid: boolean;
  moqRequired: number;
}

export interface CustomBulkQuote {
  quoteId: string;
  quoteNumber: string;
  status: 'SUBMITTED' | 'REVIEWING' | 'QUOTED' | 'APPROVED';
  request: CustomBulkQuoteRequest;
  estimate: CustomBulkEstimateBreakdown;
  whatsappSummaryUrl: string;
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Contact Inquiry & PayHere Webhook Models
// ---------------------------------------------------------------------------

export interface ContactInquiryRequest {
  name: string;
  phone: string;
  email?: string;
  topic: ContactTopic;
  orderId?: string;
  message: string;
}

export interface ContactInquiry {
  inquiryId: string;
  status: 'RECEIVED' | 'RESPONDED';
  name: string;
  phone: string;
  email?: string;
  topic: ContactTopic;
  orderId?: string;
  message: string;
  createdAt: string;
}

export interface PayHereNotifyPayload {
  merchant_id: string;
  order_id: string;
  payment_id: string;
  payhere_amount: string;
  payhere_currency: string;
  status_code: string;
  md5sig: string;
  custom_1?: string;
  custom_2?: string;
  method?: string;
  status_message?: string;
}

// ---------------------------------------------------------------------------
// API Request / Response Contracts
// ---------------------------------------------------------------------------

export interface ProductsQueryParams {
  category?: CategorySlug | 'all';
  fit?: FitType;
  size?: SizeCode;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
  q?: string;
  bestseller?: boolean;
  sort?: ProductSortOption;
  page?: number;
  limit?: number;
}

export interface ProductFacetCounts {
  categories: Record<CategorySlug, number>;
  fits: Record<FitType, number>;
  sizes: Record<SizeCode, number>;
  colors: Array<{ name: string; hex: string; count: number }>;
  priceBoundsLkr: { min: number; max: number };
}

export interface ProductsResponse {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  facets: ProductFacetCounts;
}

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export interface ApiErrorResponse {
  ok: false;
  error: {
    code:
      | 'VALIDATION_ERROR'
      | 'NOT_FOUND'
      | 'OUT_OF_STOCK'
      | 'MOQ_NOT_MET'
      | 'INVALID_SIGNATURE'
      | 'PAYLOAD_TOO_LARGE'
      | 'INTERNAL_ERROR';
    message: string;
    details?: ApiErrorDetail[];
  };
}

export interface ApiSuccessResponse<T> {
  ok: true;
  data: T;
}

// ---------------------------------------------------------------------------
// Canonical Catalog Seed Dataset Shape (data/catalog.json)
// ---------------------------------------------------------------------------

export interface StoreConfig {
  brandName: string;
  brandStatus: string;
  locale: 'en-LK';
  currency: 'LKR';
  currencySymbol: 'Rs.';
  whatsapp: {
    display: string;
    raw: string;
    international: string;
    status: string;
  };
  shipping: {
    freeThresholdLkr: number;
    colomboFeeLkr: number;
    outstationFeeLkr: number;
    colomboDistricts: SriLankaDistrict[];
    colomboTimeline: string;
    outstationTimeline: string;
    dispatchCutoff: string;
  };
  bankTransfer: Omit<BankTransferDetails, 'reference'>;
  designCredit: {
    label: string;
    brand: string;
    url: string;
  };
  districts: SriLankaDistrict[];
}

export interface FaqItem {
  id: string;
  category: 'delivery' | 'payments' | 'returns' | 'fabric' | 'custom';
  question: string;
  answer: string;
}

export interface CustomPrintingConfig {
  garmentStyles: GarmentStyleConfig[];
  printMethods: PrintMethodConfig[];
  placementSurchargesLkr: Record<PrintPlacement, number>;
  volumeDiscountTiers: Array<{
    minQty: number;
    maxQty: number | null;
    discountRate: number;
  }>;
  displayTiers: PrintTierDisplayRow[];
  acceptedArtworkExtensions: string[];
  maxArtworkSizeMb: number;
}

export interface CatalogDataset {
  schemaVersion: string;
  generatedAt: string;
  storeConfig: StoreConfig;
  categories: CategoryMeta[];
  products: Product[];
  sizeGuide: SizeGuideData;
  customPrinting: CustomPrintingConfig;
  faqs: FaqItem[];
}
