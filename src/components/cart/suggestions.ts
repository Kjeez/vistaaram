import type { CartItem } from "@/context/CartContext";
import { cartFields, productPath, type CatalogProduct } from "@/lib/catalog";

export interface Suggestion {
  /** What goes into the cart. */
  item: CartItem;
  title: string;
  href: string;
  description: string;
}

/** Products that aren't in the cart yet, each as its first (smallest) pack. */
export function suggestionsFor(catalog: CatalogProduct[], items: CartItem[]): Suggestion[] {
  return catalog
    .filter((p) => !items.some((i) => p.variants.some((v) => v.id === i.variantId)))
    .map((p) => ({
      item: { ...cartFields(p, p.variants[0]), quantity: 1 },
      title: p.title,
      href: productPath(p),
      description: p.page.cardText,
    }));
}
