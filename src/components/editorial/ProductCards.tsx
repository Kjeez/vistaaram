import Link from "next/link";
import { getCatalog } from "@/lib/catalog-server";
import ProductCard from "./ProductCard";
import { Eyebrow, Title, containerClass, textLinkClass } from "./ui";

/** "Our Products": one simple card per product. Product pages leave themselves out with `exclude` (a handle). */
export default async function ProductCards({ id = "products", title = "Sacred essentials", exclude }: { id?: string; title?: string; exclude?: string }) {
  const products = (await getCatalog()).filter((p) => p.handle !== exclude);
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="bg-[#FAF6EE] scroll-mt-20">
      <div className={`${containerClass} pt-[clamp(48px,7vw,96px)] pb-[clamp(56px,8vw,104px)]`}>
        <div className="flex flex-wrap justify-between items-end gap-4">
          <div>
            <Eyebrow>Our products</Eyebrow>
            <Title id={`${id}-title`} size="md" className="mt-3">{title}</Title>
          </div>
          <Link href="/shop" className={textLinkClass}>
            View all products →
          </Link>
        </div>

        <div className={`mt-10 grid grid-cols-1 sm:grid-cols-2 ${exclude ? "" : "lg:grid-cols-3"} gap-x-7 gap-y-10`}>
          {products.map((p) => (
            <ProductCard key={p.handle} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
