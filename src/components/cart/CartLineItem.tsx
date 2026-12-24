"use client";

import { useCatalog } from "@/context/CatalogContext";
import { findVariant } from "@/lib/catalog";
import Image from "next/image";
import { useCart, CartItem } from "@/context/CartContext";

/** Same limit as the product pages. */
const MAX_QUANTITY = 20;

const stepClass =
  "w-8 h-8 flex items-center justify-center text-[18px] text-[#4A423C] hover:text-black disabled:opacity-30 transition-colors";

export default function CartLineItem({ item }: { item: CartItem }) {
  const { updateQuantity, removeItem, upgradePack } = useCart();
  const match = findVariant(useCatalog(), item.variantId);
  // One of the smallest pack: offer the next one up.
  const bigger = item.quantity === 1 && match?.product.variants[0] === match?.variant ? match?.product.variants[1] : undefined;

  const lineTotal = item.price * item.quantity;

  return (
    <div className="flex flex-col">
      {/* Columns match the Product / Quantity / Total header on the cart page (hidden on phones). */}
      <div className="grid grid-cols-[80px_1fr_auto] sm:grid-cols-[96px_1fr_120px_80px] gap-x-4 sm:gap-x-6 gap-y-3 py-6 items-center">
        <div className="relative w-20 h-20 sm:w-24 sm:h-24 row-span-2 sm:row-span-1 self-start sm:self-center rounded-xl overflow-hidden bg-white border border-[#E6DED2]">
          <Image src={item.image || "/images/product/sambrani-box-ritual.jpg"} alt={item.name} fill sizes="96px" className="object-cover" />
        </div>

        <div className="min-w-0 col-span-2 sm:col-span-1">
          <h3 className="font-display text-[#751E29] text-[18px] md:text-[20px] font-medium leading-tight">{item.name}</h3>
          <p className="text-[#66544D] text-[13px] mt-1">{item.subtitle}</p>
          <button
            type="button"
            onClick={() => removeItem(item.id)}
            aria-label={`Remove ${item.name}`}
            className="mt-2 text-[#66544D] text-[13px] underline underline-offset-2 hover:text-[#751E29] transition-colors"
          >
            Remove
          </button>
        </div>

        <div className="flex items-center justify-between border border-[#C9A24B]/40 bg-white rounded-[6px] h-10 w-[112px] px-1 sm:justify-self-center">
          <button
            type="button"
            onClick={() => updateQuantity(item.id, item.quantity - 1)}
            disabled={item.quantity <= 1}
            aria-label="Decrease quantity"
            className={stepClass}
          >
            −
          </button>
          <span className="text-[14px] font-medium text-[#4A423C]" aria-live="polite">{item.quantity}</span>
          <button
            type="button"
            onClick={() => updateQuantity(item.id, item.quantity + 1)}
            disabled={item.quantity >= MAX_QUANTITY}
            aria-label="Increase quantity"
            className={stepClass}
          >
            +
          </button>
        </div>

        <p className="text-right font-display text-[#751E29] text-[18px] md:text-[20px] font-medium">₹{lineTotal.toLocaleString("en-IN")}</p>
      </div>

      {/* Upsell row for one of the smallest pack */}
      {bigger && (
        <div className="flex items-center justify-between bg-[#FAF6EE] border border-[#C9A24B]/40 rounded-lg p-3 sm:px-4 sm:py-3 mt-2 mb-4">
          <div className="flex items-center gap-3">
            {/* Simple diya icon */}
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#C9A24B" strokeWidth="1.5" className="shrink-0">
              <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" stroke="none" />
              <path d="M12 21c-4.97 0-9-4.03-9-9 0-4.97 4.03-9 9-9 1.5 0 2.92.38 4.15 1.05C18.25 4.6 21 8.2 21 12c0 4.97-4.03 9-9 9z" fill="none" />
              <path d="M12 20s-6-3-6-8c0-3.3 2.7-6 6-9 3.3 3 6 5.7 6 9 0 5-6 8-6 8z" fill="none" />
            </svg>
            <p className="text-[#5A4F46] text-[13px] md:text-[14px]">
              <span className="font-medium">Complete your ritual</span> — make it {(bigger.contents || bigger.label).split(" · ").reverse().join(", ").toLowerCase()}
            </p>
          </div>
          <button 
            onClick={() => upgradePack(item)}
            className="shrink-0 ml-4 h-8 px-4 border border-[#C9A24B] rounded-full text-[#78591A] text-[12px] font-semibold tracking-wide bg-white hover:bg-[#EADAB8] transition-colors whitespace-nowrap"
          >
            Upgrade — ₹{bigger.price.toLocaleString("en-IN")} total
          </button>
        </div>
      )}

      {/* Divider */}
      <div className="w-full h-[1px] bg-[#C9A24B]/30" />
    </div>
  );
}
