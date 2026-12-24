/**
 * The products as edited in Medusa: names, photos and prices on the product itself, the rest in its
 * "Website page" form. Served by the backend's /store/website-products; loaded by catalog-server.ts.
 */
import { storePolicy } from "@/data/content";
import { PRODUCT_HANDLE } from "@/lib/medusa";
import type { CartItem } from "@/context/CartContext";

export interface Photo {
  url: string;
  alt: string;
}

export interface TextItem {
  title: string;
  text: string;
}

export interface CatalogVariant {
  /** Medusa variant ID, which checkout charges. */
  id: string;
  sku: string;
  label: string;
  /** What one unit contains, e.g. "12 Cups · 1 Box". */
  contents: string;
  tagline: string;
  badge: string;
  price: number;
  mrp: number | null;
}

export interface CatalogProduct {
  handle: string;
  slug: string;
  title: string;
  images: Photo[];
  variants: CatalogVariant[];
  page: {
    category: string;
    badge: string;
    cardTitle: string;
    cardText: string;
    searchText: string;
    highlights: string[];
    details: { label: string; value: string }[];
    about: { menuLabel: string; eyebrow: string; title: string; intro: string; items: (TextItem & { n?: string })[] };
    howToUse: { title: string; image: string; imageAlt: string; steps: TextItem[] };
    rituals: { title: string; intro: string; cards: (TextItem & { image: string })[] };
    process: { eyebrow: string; title: string; image: string; imageAlt: string; steps: TextItem[] };
    faqs: { q: string; a: string }[];
    reviewHint: string;
    google: { rating: string; count: number; homes: string; reviews: { name: string; text: string }[] } | null;
  };
}

export const productPath = (product: CatalogProduct) => `/product/${product.slug}`;

/** The Sambrani cups, which the home, shop and story pages feature. */
export const mainProduct = (catalog: CatalogProduct[]) =>
  catalog.find((p) => p.handle === PRODUCT_HANDLE) ?? catalog[0];

/** Google rating and reviews of Vistaaram, kept on the main product. */
export const googleReviews = (catalog: CatalogProduct[]) => catalog.find((p) => p.page.google)?.page.google ?? null;

/** The crossed-out MRP, only when it is really above the price. */
export const mrpOf = (variant: CatalogVariant) =>
  variant.mrp && variant.mrp > variant.price ? variant.mrp : null;

/** Checkout's own rule: an order ships free from the threshold, so a pack at or above it always does. */
export const shipsFree = (amount: number) => amount >= storePolicy.freeShippingThreshold;

export function cartFields(product: CatalogProduct, variant: CatalogVariant): Omit<CartItem, "quantity"> {
  return {
    id: variant.id,
    variantId: variant.id,
    name: product.variants.length > 1 ? `${product.title} — ${variant.label}` : product.title,
    price: variant.price,
    originalPrice: mrpOf(variant) ?? variant.price,
    image: product.images[0].url,
    subtitle: variant.contents || product.page.category,
  };
}

export function findVariant(catalog: CatalogProduct[], variantId?: string | null) {
  if (!variantId) return undefined;
  for (const product of catalog) {
    const variant = product.variants.find((v) => v.id === variantId);
    if (variant) return { product, variant };
  }
  return undefined;
}
