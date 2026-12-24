"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useCatalog } from "@/context/CatalogContext";
import { suggestionsFor, type Suggestion } from "./suggestions";

/** Products not in the cart yet, each with an Add to cart button. */
export default function CartBeforeYouGo() {
  const { items, addItem } = useCart();
  const [adding, setAdding] = useState<string | null>(null);
  const suggestions = suggestionsFor(useCatalog(), items);

  if (suggestions.length === 0) return null;

  const add = async ({ item }: Suggestion) => {
    if (adding) return;
    setAdding(item.id);
    await addItem(item);
    setAdding(null);
  };

  return (
    <section className="flex flex-col items-center mt-12 md:mt-20" aria-labelledby="also-buy">
      <div className="text-center mb-5 sm:mb-8">
        <h2 id="also-buy" className="font-display font-medium text-[#7A1F2B] text-[24px] md:text-[28px] mb-1 sm:mb-2">
          {items.length > 0 ? "You Can Also Buy" : "Our Products"}
        </h2>
        <p className="text-[#66544D] text-[14px]">Complete your ritual with these essentials</p>
      </div>

      {/* Phones: one compact row per product. From 640px: photo card with description. */}
      <div className="flex flex-wrap justify-center gap-3 sm:gap-6 w-full">
        {suggestions.map((s) => (
          <article
            key={s.item.id}
            className="flex w-full sm:w-[calc(50%-12px)] max-w-[560px] items-center sm:items-stretch p-2.5 sm:p-0 bg-white border border-[#E6DED2] rounded-xl overflow-hidden shadow-sm hover:border-[#C9A24B]/40 hover:shadow-md transition-all duration-300"
          >
            <Link
              href={s.href}
              aria-label={s.title}
              className="relative w-[76px] h-[76px] sm:w-[150px] sm:h-auto md:w-[190px] shrink-0 rounded-lg sm:rounded-none overflow-hidden bg-[#FAF6EE]"
            >
              <Image src={s.item.image} alt="" fill sizes="190px" className="object-cover" />
            </Link>
            <div className="flex flex-1 min-w-0 items-center gap-3 pl-3 sm:flex-col sm:items-stretch sm:gap-0 sm:p-4 md:p-6">
              <div className="flex-1 min-w-0">
                <h3 className="font-display font-medium text-[#751E29] text-[16px] sm:text-[18px] leading-tight">
                  <Link href={s.href} className="hover:underline underline-offset-4">{s.title}</Link>
                </h3>
                <p className="hidden sm:block text-[#5A4F46] text-[13px] leading-relaxed mt-2">{s.description}</p>
                <p className="flex items-baseline gap-2 mt-1.5 sm:mt-3 sm:mb-4">
                  <span className="text-[16px] sm:text-[18px] font-semibold text-[#2A1B18]">₹{s.item.price}</span>
                  {s.item.originalPrice > s.item.price && (
                    <span className="text-[13px] text-[#756A63]">
                      <span className="hidden sm:inline">MRP </span>
                      <s>₹{s.item.originalPrice}</s>
                    </span>
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => add(s)}
                disabled={adding !== null}
                aria-label={`Add ${s.title} to cart`}
                className="shrink-0 h-11 w-[84px] sm:w-full rounded-full bg-[#751E29] text-[#FAF6EE] text-[14px] sm:text-[13px] font-semibold sm:tracking-wide hover:bg-[#5E1620] disabled:opacity-70 transition-colors"
              >
                {adding === s.item.id ? (
                  "Adding…"
                ) : (
                  <>
                    <span className="sm:hidden">+ Add</span>
                    <span className="hidden sm:inline">Add to cart</span>
                  </>
                )}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
