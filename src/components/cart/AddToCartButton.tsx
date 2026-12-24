"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { cartFields, type CatalogProduct } from "@/lib/catalog";

/** Adds one of the product (its first, smallest pack) and opens the cart. */
export default function AddToCartButton({ product, className }: { product: CatalogProduct; className: string }) {
  const { addItem } = useCart();
  const [adding, setAdding] = useState(false);

  const add = async () => {
    if (adding) return;
    setAdding(true);
    try {
      await addItem({ ...cartFields(product, product.variants[0]), quantity: 1 });
    } finally {
      setAdding(false);
    }
  };

  return (
    <button type="button" onClick={add} disabled={adding} aria-label={`Add ${product.title} to cart`} className={className}>
      {adding ? "Adding…" : "Add to cart"}
    </button>
  );
}
