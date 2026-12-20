"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { businessDetails, storePolicy } from "@/data/content";
import type { SimpleProduct } from "@/data/editorial";

/**
 * Quantity + buy button for a single-price product. Adds to the cart when the product has a Medusa
 * variant; otherwise opens a WhatsApp order with the product and quantity filled in.
 */
export default function SimpleBuyBox({ product }: { product: SimpleProduct }) {
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const { addItem } = useCart();

  const total = product.price * qty;
  const freeShip = total >= storePolicy.freeShippingThreshold;

  const addToCart = async () => {
    if (adding || !product.variantId) return;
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
    } catch {
      setError("Couldn't add to cart. Please try again.");
    } finally {
      setAdding(false);
    }
  };

  const whatsappHref = `https://wa.me/${businessDetails.whatsappNumber}?text=${encodeURIComponent(
    `Hi Vistaaram, I'd like to order ${qty} × ${product.name} (₹${product.price} each).`
  )}`;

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
          : `Add ₹${storePolicy.freeShippingThreshold - total} more for free shipping.`}
      </p>

      {product.variantId ? (
        <button
          type="button"
          onClick={addToCart}
          disabled={adding}
          className="mt-6 w-full h-[54px] rounded-full bg-[#7A1F2B] text-[#FAF1E4] text-[14px] font-semibold tracking-[0.12em] uppercase hover:bg-[#561520] disabled:opacity-70 transition-colors"
        >
          {adding ? "Adding…" : "Add to cart"}
        </button>
      ) : (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 w-full h-[54px] rounded-full bg-[#7A1F2B] text-[#FAF1E4] text-[14px] font-semibold tracking-[0.12em] uppercase hover:bg-[#561520] transition-colors flex items-center justify-center"
        >
          Order on WhatsApp →
        </a>
      )}
      {error && (
        <p className="mt-3 text-[13px] text-[#9B2C2C]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
