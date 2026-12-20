"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { businessDetails, comingSoonContent } from "@/data/content";
import { homeProducts, simpleProducts } from "@/data/editorial";
import PackPurchase from "./PackPurchase";
import { Eyebrow, Title, containerClass } from "./ui";

const FILTERS = [
  { key: "all", label: "All", soon: false },
  { key: "cups", label: "Puja Essentials", soon: false },
  { key: "kits", label: "Puja Kits", soon: true },
  { key: "samagri", label: "Samagri", soon: true },
  { key: "gifts", label: "Gifting", soon: true },
] as const;

type FilterKey = (typeof FILTERS)[number]["key"];

// Category of each coming-soon item, in comingSoonContent order.
const SOON_CATEGORIES: { cat: FilterKey; label: string }[] = [
  { cat: "samagri", label: "Dhoop & Agarbatti" },
  { cat: "kits", label: "Puja Kits" },
  { cat: "samagri", label: "Samagri" },
  { cat: "gifts", label: "Gifting" },
];

/** Filter chips, the hawan cup spotlight and the coming-soon grid on /shop. */
export default function ShopCatalog() {
  const [filter, setFilter] = useState<FilterKey>("all");
  const all = comingSoonContent.items.map((item, i) => ({ ...item, ...SOON_CATEGORIES[i] }));
  const soon = all.filter((item) => filter === "all" || filter === item.cat);
  const showSpotlight = filter === "all" || filter === "cups";

  return (
    <>
      <div className={`${containerClass} flex flex-wrap items-center justify-between gap-4 py-5`}>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter products">
          {FILTERS.map((f) => {
            const on = f.key === filter;
            return (
              <button
                key={f.key}
                type="button"
                aria-pressed={on}
                onClick={() => setFilter(f.key)}
                className={`h-[38px] px-4 rounded-full border text-[14px] font-medium flex items-center gap-2 whitespace-nowrap transition-colors ${
                  on ? "border-[#7A1F2B] bg-[#7A1F2B] text-[#FAF1E4]" : "border-[#D9C49A] text-[#2A1B18] hover:border-[#7A1F2B]"
                }`}
              >
                {f.label}
                {f.soon && <span className="text-[11px] opacity-75">Soon</span>}
              </button>
            );
          })}
        </div>
        <span className="text-[13px] text-[#66544D]">{1 + simpleProducts.length} available · {all.length} coming soon</span>
      </div>

      {showSpotlight && (
        <section aria-labelledby="all-products-title" className={`${containerClass} pt-2 pb-[clamp(56px,7vw,88px)]`}>
          <Eyebrow>Available now</Eyebrow>
          <Title id="all-products-title" size="md" className="mt-3">Our products</Title>
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
            {homeProducts.map((p) => (
              <Link key={p.name} href={p.href ?? "/shop"} className="group flex flex-col">
                <div className="relative aspect-square rounded-xl overflow-hidden bg-[#EFE5D3]">
                  {p.image && (
                    <Image
                      src={p.image}
                      alt={p.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className={`${p.fullImage ? "object-contain" : "object-cover"} transition-transform duration-500 group-hover:scale-[1.03]`}
                    />
                  )}
                  <span className="absolute top-3.5 left-3.5 bg-[#7A1F2B] text-[#FAF1E4] text-[11px] font-semibold tracking-[0.14em] uppercase px-[11px] py-1.5 rounded-[13px]">
                    {p.badge}
                  </span>
                </div>
                <h3 className="font-display font-medium text-[24px] text-[#2A1B18] mt-5">{p.name}</h3>
                <p className="text-[15px] leading-relaxed text-[#66544D] mt-1.5 flex-1">{p.description}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <span className="flex items-baseline gap-2 whitespace-nowrap">
                    <span className="text-[20px] font-semibold text-[#2A1B18]">{p.price}</span>
                    {p.mrp && (
                      <span className="text-[14px] text-[#8C7E76]">
                        MRP <s>{p.mrp}</s>
                      </span>
                    )}
                  </span>
                  <span className="h-[46px] px-6 whitespace-nowrap rounded-full bg-[#7A1F2B] text-[#FAF1E4] text-[13px] font-semibold tracking-[0.1em] uppercase flex items-center group-hover:bg-[#561520] transition-colors">
                    View product
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {showSpotlight && (
        <section aria-label="Natural Sambrani Hawan Cup" className={`${containerClass} pt-2 pb-[clamp(72px,9vw,112px)]`}>
          <PackPurchase variant="shop" />
        </section>
      )}


      {soon.length > 0 && (
        <section id="coming-soon" className="bg-[#FFFDF8] border-t border-[#EFE5D3] scroll-mt-24">
          <div className={`${containerClass} py-[clamp(64px,8vw,104px)]`}>
            <div className="flex flex-wrap justify-between items-end gap-x-10 gap-y-4">
              <div>
                <Eyebrow>Coming soon</Eyebrow>
                <Title size="md" className="mt-3">More sacred offerings from Devbhoomi</Title>
              </div>
              <p className="text-[16px] leading-relaxed text-[#4A3A34] max-w-[360px]">
                Be the first to know when these arrive — we&apos;ll message you on WhatsApp.
              </p>
            </div>
            <div className="mt-11 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
              {soon.map((item) => (
                <article key={item.name} className="flex flex-col">
                  <div className="relative aspect-square rounded-lg overflow-hidden bg-[#EFE5D3]">
                    {item.image ? (
                      <Image src={item.image} alt={item.name} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[radial-gradient(circle_at_50%_40%,#F6EEDD,#EADBC0)]">
                        <Image src="/images/diya.png" alt="" width={64} height={64} className="opacity-80" />
                        <span className="text-[12px] tracking-[0.18em] uppercase text-[#8A6526] font-semibold">Photo coming soon</span>
                      </div>
                    )}
                    <span className="absolute top-3.5 left-3.5 bg-[#FAF6EE]/95 text-[#7A1F2B] text-[11px] font-semibold tracking-[0.14em] uppercase px-[11px] py-1.5 rounded-[13px]">
                      Coming soon
                    </span>
                  </div>
                  <p className="text-[11px] tracking-[0.2em] uppercase text-[#8A6526] font-semibold mt-5">{item.label}</p>
                  <h3 className="font-display font-medium text-[24px] text-[#2A1B18] mt-2">{item.name}</h3>
                  <p className="text-[15px] leading-relaxed text-[#66544D] mt-2 flex-1">{item.description}</p>
                  <a
                    href={`https://wa.me/${businessDetails.whatsappNumber}?text=${encodeURIComponent(comingSoonContent.notifyMessage(item.name))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 h-[46px] rounded-full border border-[#C6A15B] text-[#7A1F2B] text-[14px] font-semibold flex items-center justify-center hover:bg-[#F6EEDD] transition-colors"
                  >
                    Notify me on WhatsApp →
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
