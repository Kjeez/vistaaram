import "server-only";
import { cache } from "react";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import savedProducts from "@/data/products.json";
import type { CatalogProduct } from "@/lib/catalog";
import { MEDUSA_BACKEND_URL, MEDUSA_PUBLISHABLE_KEY, VARIANT_IDS } from "@/lib/medusa";

/** The copy in the code, used only when there is nothing from Medusa to show yet. */
const saved: CatalogProduct[] = savedProducts.map((product) => ({
  ...product,
  variants: product.variants.map((v) => ({ ...v, id: VARIANT_IDS[v.sku] ?? v.sku })),
}));

/**
 * The products from Medusa, at most a minute old.
 *
 * If Medusa can't be reached, this throws: Next.js then keeps serving the last good page and tries
 * again. Only a build or local development, which have no earlier page, use the copy in the code.
 */
export const getCatalog = cache(async (): Promise<CatalogProduct[]> => {
  try {
    const res = await fetch(`${MEDUSA_BACKEND_URL}/store/website-products`, {
      headers: { "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY },
      next: { revalidate: 60 },
    });
    if (!res.ok) throw new Error(`Medusa answered ${res.status}`);
    const { products } = (await res.json()) as { products: CatalogProduct[] };
    if (!products.length) throw new Error("Medusa has no products with a website page");
    return products;
  } catch (err) {
    if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD || process.env.NODE_ENV === "development") {
      console.warn("Using the products saved in the code:", err);
      return saved;
    }
    throw err;
  }
});
