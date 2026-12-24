"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";
import { findVariant, mainProduct, type CatalogProduct } from "@/lib/catalog";

const CatalogContext = createContext<CatalogProduct[]>([]);

/** Gives client components the products the root layout loaded from Medusa. */
export function CatalogProvider({ products, children }: { products: CatalogProduct[]; children: ReactNode }) {
  return <CatalogContext.Provider value={products}>{children}</CatalogContext.Provider>;
}

export const useCatalog = () => useContext(CatalogContext);

/** Photo for a cart or order item: the product's current one, else the one stored with the item. */
export function useItemPhoto() {
  const catalog = useCatalog();
  return useCallback(
    (item: { variant_id?: string | null; thumbnail?: string | null }) =>
      findVariant(catalog, item.variant_id)?.product.images[0].url ||
      item.thumbnail ||
      mainProduct(catalog).images[0].url,
    [catalog],
  );
}
