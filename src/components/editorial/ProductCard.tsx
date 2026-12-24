import Image from "next/image";
import Link from "next/link";
import { mrpOf, productPath, type CatalogProduct } from "@/lib/catalog";
import AddToCartButton from "@/components/cart/AddToCartButton";

/** Card for a product on sale (homepage and /shop): the photo and text open its page, "Add to cart" adds one. */
export default function ProductCard({ product }: { product: CatalogProduct }) {
  const { page, images, variants } = product;
  const href = productPath(product);
  const name = page.cardTitle || product.title;
  const mrp = mrpOf(variants[0]);
  const button =
    "h-[48px] px-2 whitespace-nowrap rounded-full text-[13px] font-semibold tracking-[0.06em] uppercase flex items-center justify-center transition-colors";
  return (
    <article className="flex flex-col">
      <Link href={href} className="group flex flex-col flex-1">
        <div className="relative aspect-square rounded-xl overflow-hidden bg-[#EFE5D3]">
          <Image
            src={images[0].url}
            alt={name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          {page.badge && (
            <span className="absolute top-3.5 left-3.5 bg-[#7A1F2B] text-[#FAF1E4] text-[11px] font-semibold tracking-[0.14em] uppercase px-[11px] py-1.5 rounded-[13px]">
              {page.badge}
            </span>
          )}
        </div>
        <h3 className="font-display font-medium text-[24px] text-[#2A1B18] mt-5">{name}</h3>
        <p className="text-[15px] leading-relaxed text-[#66544D] mt-1.5 flex-1">{page.cardText}</p>
        <span className="mt-4 flex items-baseline gap-2 whitespace-nowrap">
          <span className="text-[20px] font-semibold text-[#2A1B18]">
            {variants.length > 1 && "From "}₹{variants[0].price.toLocaleString("en-IN")}
          </span>
          {mrp && (
            <span className="text-[14px] text-[#66544D]">
              MRP <s>₹{mrp.toLocaleString("en-IN")}</s>
            </span>
          )}
        </span>
      </Link>
      <div className="mt-4 flex gap-3 *:flex-1">
        <AddToCartButton
          product={product}
          className={`${button} bg-[#7A1F2B] text-[#FAF1E4] hover:bg-[#561520] disabled:opacity-70`}
        />
        <Link
          href={href}
          aria-label={`View ${name}`}
          className={`${button} border-[1.5px] border-[#7A1F2B] text-[#7A1F2B] hover:bg-[#F6EEDD]`}
        >
          View product
        </Link>
      </div>
    </article>
  );
}
