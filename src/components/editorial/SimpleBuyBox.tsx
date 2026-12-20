"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { storePolicy } from "@/data/content";
import type { SimpleProduct } from "@/data/editorial";

/**
 * Quantity, Add to cart and Buy now for a single-price product. Checkout charges the Medusa variant,
 * so the product needs its variant id (env var) before it can be paid for.
 */
export default function SimpleBuyBox({ product }: { product: SimpleProduct }) {
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const { addItem } = useCart();
  const router = useRouter();

  const total = product.price * qty;
  const freeShip = total >= storePolicy.freeShippingThreshold;

  const addToCart = async (buyNow: boolean) => {
    if (adding) return;
    setAdding(true);
    setError("");
    try {
      await addItem({
        id: product.slug,
        name: product.name,
        variantId: product.variantId,
        price: product.price,
        originalPrice: product.mrp ?? product.price,
        quantity: qty,
        image: product.image,
        subtitle: product.category,
      });
      if (buyNow) router.push("/cart");
    } catch {
      setError("Couldn't add to cart. Please try again.");
    } finally {
      setAdding(false);
    }
  };

  const stepBtn =
    "w-11 h-full flex items-center justify-center text-[20px] text-[#7A1F2B] disabled:opacity-35 hover:bg-[#F6EEDD] transition-colors";

  return (
    <div>
      <div className="flex items-center gap-4">
        <span className="text-[15px] text-[#4A3A34]">Quantity</span>
        <div className="h-[46px] flex items-center rounded-full border border-[#D9C49A] overflow-hidden bg-[#FFFDF8]">
          <button type="button" className={stepBtn} onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity">
            −
          </button>
          <span className="w-10 text-center text-[16px] font-semibold text-[#2A1B18]" aria-live="polite">
            {qty}
          </span>
          <button type="button" className={stepBtn} onClick={() => setQty((q) => Math.min(20, q + 1))} disabled={qty >= 20} aria-label="Increase quantity">
            +
          </button>
        </div>
      </div>

      <div className="mt-6 flex items-baseline justify-between gap-4 border-t border-[#EFE5D3] pt-5">
        <span className="text-[15px] text-[#4A3A34]">Total</span>
        <span className="text-[26px] font-semibold text-[#2A1B18]">₹{total}</span>
      </div>
      <p className="text-[13px] text-[#66544D] mt-1">
        {freeShip
          ? "This order ships free."
          : `+ Shipping · Free shipping on orders above ₹${storePolicy.freeShippingThreshold}`}
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => addToCart(false)}
          disabled={adding}
          className="h-[54px] rounded-full border-[1.5px] border-[#7A1F2B] text-[#7A1F2B] text-[14px] font-semibold tracking-[0.12em] uppercase hover:bg-[#F6EEDD] disabled:opacity-70 transition-colors"
        >
          {adding ? "Adding…" : "Add to cart"}
        </button>
        <button
          type="button"
          onClick={() => addToCart(true)}
          disabled={adding}
          className="h-[54px] rounded-full bg-[#7A1F2B] text-[#FAF1E4] text-[14px] font-semibold tracking-[0.12em] uppercase hover:bg-[#561520] disabled:opacity-70 transition-colors"
        >
          Buy now
        </button>
      </div>
      {error && (
        <p className="mt-3 text-[13px] text-[#9B2C2C]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
