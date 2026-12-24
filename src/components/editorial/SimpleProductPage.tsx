import Link from "next/link";
import Navbar from "@/components/sections/Navbar";
import Footer from "@/components/sections/Footer";
import PageTransition from "@/components/ui/PageTransition";
import ProductCards from "./ProductCards";
import FaqList from "./FaqList";
import PackPurchase from "./PackPurchase";
import { ComingSoonStrip, DetailsSection, HowToUseSection, InsideSection, ProductSubNav, VoicesSection } from "./ProductSections";
import ProductReviews from "@/components/sections/ProductReviews";
import { containerClass } from "./ui";
import { orderFaqs, type SimpleProduct } from "@/data/editorial";
import { SITE_URL } from "@/lib/site";

const SECTIONS = [
  { href: "#details", label: "Details" },
  { href: "#inside", label: "About" },
  { href: "#how", label: "How to use" },
  { href: "#reviews", label: "Reviews" },
  { href: "#faq", label: "FAQ" },
];

/** Product page for a single-price product (Dhuni, Cotton Wick), built from the same sections as the Sambrani page. */
export default function SimpleProductPage({ product }: { product: SimpleProduct }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.gallery.map((g) => `${SITE_URL}${g.src}`),
    brand: { "@type": "Brand", name: "Vistaaram" },
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/product/${product.slug}`,
      priceCurrency: "INR",
      price: product.price,
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Navbar />
      <PageTransition>
        <main className="bg-[#FAF6EE] text-[#2A1B18]">
          <section className={`${containerClass} pt-6 pb-[clamp(64px,8vw,104px)]`}>
            <nav aria-label="Breadcrumb" className="text-[13px] text-[#66544D] flex flex-wrap gap-2">
              <Link href="/" className="hover:text-[#7A1F2B]">Home</Link>
              <span>/</span>
              <Link href="/shop" className="hover:text-[#7A1F2B]">Products</Link>
              <span>/</span>
              <span className="text-[#2A1B18]">{product.name}</span>
            </nav>

            <div className="mt-6">
              <PackPurchase variant="product" product={product} />
            </div>
          </section>

          <ProductSubNav links={SECTIONS} />
          <DetailsSection details={product.specs} />
          <InsideSection
            content={{
              eyebrow: "About",
              title: ["Made for", "your daily puja"],
              intro: product.about.join(" "),
              items: product.highlights.map((title, i) => ({ n: String(i + 1).padStart(2, "0"), title })),
            }}
          />
          <HowToUseSection title="How to use it" steps={product.howToUse.map((title) => ({ title }))} image={product.howToUseImage} />
          {/* Google reviews are about Vistaaram as a whole; this product's own reviews follow. */}
          <VoicesSection title="What Customers Say About Vistaaram" />
          <ProductReviews
            handle={product.slug}
            emptyText={`Bought the ${product.name}? Tell other devotees what you thought.`}
            placeholder={product.reviewPlaceholder}
          />
          <FaqList id="faq" eyebrow="Common questions" faqs={[...product.faqs, ...orderFaqs]} moreHref="/#faq" />
          <ProductCards id="more-products" title="You might also like" exclude={`/product/${product.slug}`} />
          <ComingSoonStrip />
        </main>
      </PageTransition>
      <Footer />
      {/* Room for the fixed add-to-cart bar on phones. */}
      <div className="min-[860px]:hidden h-[76px] bg-[#5A1520]" aria-hidden="true" />
    </>
  );
}
