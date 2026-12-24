"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { packCartFields, simpleCartFields, useCart, type CartItem } from "@/context/CartContext";
import { productContent } from "@/data/content";
import { simpleProducts } from "@/data/editorial";
import { PACK_OPTIONS } from "@/lib/medusa";
import { PRODUCT_PATH } from "@/lib/site";

type Suggestion = Omit<CartItem, "quantity"> & { href: string; description: string; inCart: (items: CartItem[]) => boolean };

const pack = PACK_OPTIONS[0];

/** Everything that can be bought today. A product without its Medusa variant can't be charged, so it is left out. */
const SUGGESTIONS: Suggestion[] = [
  {
    ...packCartFields(pack),
    id: `sambrani-cup-${pack.id}`,
    name: productContent.name,
    href: PRODUCT_PATH,
    description: `${pack.cups} charcoal-free cups made with temple flowers.`,
    inCart: (items) => items.some((i) => PACK_OPTIONS.some((p) => p.variantId === i.variantId)),
  },
  ...simpleProducts
    .filter((p) => p.variantId)
    .map((p) => ({
      ...simpleCartFields(p),
      id: p.slug,
      href: `/product/${p.slug}`,
      description: p.description,
      inCart: (items: CartItem[]) => items.some((i) => i.variantId === p.variantId),
    })),
];

/** Products not in the cart yet, each with an Add to cart button. */
export default function CartBeforeYouGo() {
  const { items, addItem } = useCart();
  const [adding, setAdding] = useState<string | null>(null);
  const suggestions = SUGGESTIONS.filter((s) => !s.inCart(items));

  if (suggestions.length === 0) return null;

  const add = async ({ id, variantId, price, originalPrice, image, subtitle, name }: Suggestion) => {
    if (adding) return;
    setAdding(id);
    const fullName = id.startsWith("sambrani") ? packCartFields(pack).name : name;
    await addItem({ id, variantId, price, originalPrice, image, subtitle, name: fullName, quantity: 1 });
    setAdding(null);
  };

  return (
    <section className="flex flex-col items-center mt-12 md:mt-20" aria-labelledby="also-buy">
      <div className="text-center mb-8">
        <h2 id="also-buy" className="font-display font-medium text-[#7A1F2B] text-[24px] md:text-[28px] mb-2">
          {items.length > 0 ? "You Can Also Buy" : "Our Products"}
        </h2>
        <p className="text-[#66544D] text-[14px]">Complete your ritual with these essentials</p>
      </div>

      <div className="flex flex-wrap justify-center gap-6 w-full">
        {suggestions.map((s) => (
          <article
            key={s.id}
            className="flex w-full sm:w-[calc(50%-12px)] max-w-[560px] bg-white border border-[#E6DED2] rounded-xl overflow-hidden shadow-sm hover:border-[#C9A24B]/40 hover:shadow-md transition-all duration-300"
          >
            <Link href={s.href} aria-label={s.name} className="relative w-[120px] md:w-[190px] shrink-0 bg-[#FAF6EE]">
              <Image src={s.image} alt="" fill sizes="190px" className="object-cover" />
            </Link>
            <div className="flex flex-col p-4 md:p-6 flex-1 min-w-0">
              <h3 className="font-display font-medium text-[#751E29] text-[18px] leading-tight">
                <Link href={s.href} className="hover:underline underline-offset-4">{s.name}</Link>
              </h3>
              <p className="text-[#5A4F46] text-[13px] leading-relaxed mt-2">{s.description}</p>
              <p className="flex items-baseline gap-2 mt-3 mb-4">
                <span className="text-[18px] font-semibold text-[#2A1B18]">₹{s.price}</span>
                {s.originalPrice > s.price && (
                  <span className="text-[13px] text-[#756A63]">
                    MRP <s>₹{s.originalPrice}</s>
                  </span>
                )}
              </p>
              <button
                type="button"
                onClick={() => add(s)}
                disabled={adding !== null}
                className="mt-auto w-full h-11 rounded-full bg-[#751E29] text-[#FAF6EE] text-[13px] font-semibold tracking-wide hover:bg-[#5E1620] disabled:opacity-70 transition-colors"
              >
                {adding === s.id ? "Adding…" : "Add to cart"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
