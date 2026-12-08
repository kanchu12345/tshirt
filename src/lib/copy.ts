import copyData from "../../docs/03-copy-content.json";

export type TeeSize = "XS" | "S" | "M" | "L" | "XL" | "XXL";
export type TeeFit = "Oversized" | "Boxy" | "Regular";

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductItem {
  id: string;
  sku: string;
  slug: string;
  name: string;
  category: string;
  fit: TeeFit;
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
  colors: ProductColor[];
  sizes: TeeSize[];
}

export interface CategoryCardCopy {
  id: string;
  title: string;
  badge: string;
  shortDescription: string;
  priceFrom: string;
  ctaLabel: string;
  href: string;
}

export const COPY = copyData;

export const PRODUCTS: ProductItem[] = copyData.products as ProductItem[];

export const CATEGORY_MAP: Record<
  string,
  {
    slug: string;
    title: string;
    h1: string;
    description: string;
    filterFn: (p: ProductItem) => boolean;
  }
> = {
  oversized: {
    slug: "oversized",
    title: "Oversized T-Shirts Sri Lanka (220–240 GSM)",
    h1: "Oversized T-Shirts in Sri Lanka",
    description:
      "Boxy 220–240 GSM combed cotton oversized tees with drop shoulders and thick ribbed collars built for Sri Lanka's climate.",
    filterFn: (p) => p.fit === "Oversized" || p.category === "Oversized Tees",
  },
  graphic: {
    slug: "graphic",
    title: "Graphic T-Shirts Sri Lanka | Streetwear & DTF",
    h1: "Graphic T-Shirts in Sri Lanka",
    description:
      "Original Sri Lanka-inspired prints using crack-resistant DTF and breathable soft-hand screen printing on 200–220 GSM cotton.",
    filterFn: (p) => p.category === "Graphic Tees",
  },
  essentials: {
    slug: "essentials",
    title: "Plain Cotton T-Shirts & Packs Sri Lanka",
    h1: "Everyday Cotton T-Shirts & 3-Packs",
    description:
      "Pre-shrunk 180–190 GSM combed cotton crew necks, pocket tees, and 3-pack value bundles built for daily Sri Lankan wear.",
    filterFn: (p) => p.category === "Everyday Essentials",
  },
  bundles: {
    slug: "bundles",
    title: "T-Shirt 3-Pack Bundles Sri Lanka",
    h1: "Everyday T-Shirt Bundles",
    description:
      "Multi-pack 180 GSM combed cotton T-shirt bundles offering per-tee savings with islandwide Cash on Delivery.",
    filterFn: (p) => p.slug.includes("bundle") || p.slug.includes("3-pack"),
  },
};

export function getAllProducts(): ProductItem[] {
  return PRODUCTS;
}

export function getProductBySlug(slug: string): ProductItem | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getCategoryMeta(categorySlug: string) {
  return CATEGORY_MAP[categorySlug.toLowerCase()];
}

export function getProductsByCategory(categorySlug: string): ProductItem[] {
  const meta = getCategoryMeta(categorySlug);
  if (!meta) return PRODUCTS;
  return PRODUCTS.filter(meta.filterFn);
}
