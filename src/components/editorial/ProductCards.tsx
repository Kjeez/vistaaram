import Image from "next/image";
import Link from "next/link";
import { businessDetails, comingSoonContent } from "@/data/content";
import { homeProducts } from "@/data/editorial";
import { Eyebrow, Title, containerClass, textLinkClass } from "./ui";

/** Homepage "Our Products": one simple card per product; full details live on each product page. */
export default function ProductCards({ id = "products" }: { id?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="bg-[#FAF6EE] scroll-mt-20">
      <div className={`${containerClass} pt-[clamp(48px,7vw,96px)] pb-[clamp(56px,8vw,104px)]`}>
        <div className="flex flex-wrap justify-between items-end gap-4">
          <div>
            <Eyebrow>Our products</Eyebrow>
            <Title id={`${id}-title`} size="md" className="mt-3">Sacred essentials from Devbhoomi</Title>
          </div>
          <Link href="/shop" className={textLinkClass}>
            View all products →
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
          {homeProducts.map((p) => {
            const card = (
              <>
                <div className="relative aspect-square rounded-xl overflow-hidden bg-[#EFE5D3]">
                  {p.image ? (
                    <Image
                      src={p.image}
                      alt={p.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className={`${p.fullImage ? "object-contain" : "object-cover"} transition-transform duration-500 group-hover:scale-[1.03]`}
                    />
                  ) : (
                    // TODO(content): replace with the real photo once the packaging is final.
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[radial-gradient(circle_at_50%_40%,#F6EEDD,#EADBC0)]">
                      <Image src="/images/diya.png" alt="" width={72} height={72} className="opacity-80" />
                      <span className="text-[12px] tracking-[0.18em] uppercase text-[#8A6526] font-semibold">Photo coming soon</span>
                    </div>
                  )}
                  <span
                    className={`absolute top-3.5 left-3.5 text-[11px] font-semibold tracking-[0.14em] uppercase px-[11px] py-1.5 rounded-[13px] ${
                      p.href ? "bg-[#7A1F2B] text-[#FAF1E4]" : "bg-[#FAF6EE]/95 text-[#7A1F2B]"
                    }`}
                  >
                    {p.badge}
                  </span>
                </div>
                <h3 className="font-display font-medium text-[24px] text-[#2A1B18] mt-5">{p.name}</h3>
                <p className="text-[15px] leading-relaxed text-[#66544D] mt-1.5 flex-1">{p.description}</p>
              </>
            );
            const price = p.price && (
              <span className="flex items-baseline gap-2 whitespace-nowrap">
                <span className="text-[18px] font-semibold text-[#2A1B18]">{p.price}</span>
                {p.mrp && (
                  <span className="text-[14px] text-[#8C7E76]">
                    MRP <s>{p.mrp}</s>
                  </span>
                )}
              </span>
            );

            return p.href ? (
              <Link key={p.name} href={p.href} className="group flex flex-col">
                {card}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  {price}
                  <span className="h-[46px] px-6 whitespace-nowrap rounded-full bg-[#7A1F2B] text-[#FAF1E4] text-[13px] font-semibold tracking-[0.1em] uppercase flex items-center group-hover:bg-[#561520] transition-colors">
                    View product
                  </span>
                </div>
              </Link>
            ) : (
              <article key={p.name} className="flex flex-col">
                {card}
                {price && <div className="mt-4">{price}</div>}
                <a
                  href={`https://wa.me/${businessDetails.whatsappNumber}?text=${encodeURIComponent(comingSoonContent.notifyMessage(p.name))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 h-[46px] rounded-full border border-[#C6A15B] text-[#7A1F2B] text-[14px] font-semibold flex items-center justify-center hover:bg-[#F6EEDD] transition-colors"
                >
                  Notify me on WhatsApp →
                </a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
