"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { cartItemFor } from "./suggestions";

/** Adds one of the product at `href` (the hawan cup as Pack of 1) and opens the cart. */
export default function AddToCartButton({ href, name, className }: { href: string; name: string; className: string }) {
  const { addItem } = useCart();
  const [adding, setAdding] = useState(false);
  const item = cartItemFor(href);
  if (!item) return null;

  const add = async () => {
    if (adding) return;
    setAdding(true);
    try {
      await addItem(item);
    } finally {
      setAdding(false);
    }
  };

  return (
    <button type="button" onClick={add} disabled={adding} aria-label={`Add ${name} to cart`} className={className}>
      {adding ? "Adding…" : "Add to cart"}
    </button>
  );
}
