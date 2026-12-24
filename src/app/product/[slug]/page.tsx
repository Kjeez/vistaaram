import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/sections/Navbar";
import Footer from "@/components/sections/Footer";
import ProductReviews from "@/components/sections/ProductReviews";
import PageTransition from "@/components/ui/PageTransition";
import PackPurchase from "@/components/editorial/PackPurchase";
import FaqList from "@/components/editorial/FaqList";
import ProductCards from "@/components/editorial/ProductCards";
import {
  ComingSoonStrip,
  DetailsSection,
  HowToUseSection,
  InsideSection,
  ProcessSection,
  ProductSubNav,
  RitualsSection,
  VoicesSection,
} from "@/components/editorial/ProductSections";
import { productPath, type CatalogProduct } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalog-server";
import { SITE_URL } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

async function getProduct({ params }: Props) {
  const { slug } = await params;
  return (await getCatalog()).find((p) => p.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const product = await getProduct(props);
  const title = `${product.title} | Vistaaram`;
  const description = product.page.searchText || product.page.cardText;
  return {
    title,
    description,
    alternates: { canonical: productPath(product) },
    openGraph: {
      type: "website",
      url: productPath(product),
      title,
      description,
      images: [{ url: product.images[0].url, alt: product.title }],
    },
  };
}

export async function generateStaticParams() {
  return (await getCatalog()).map(({ slug }) => ({ slug }));
}

/** Structured data for Google Shopping / rich results. */
function productJsonLd(product: CatalogProduct) {
  const prices = product.variants.map((v) => v.price);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.page.searchText || product.page.cardText,
    image: product.images.map((img) => new URL(img.url, SITE_URL).href),
    brand: { "@type": "Brand", name: "Vistaaram" },
    offers: {
      ...(prices.length > 1
        ? { "@type": "AggregateOffer", lowPrice: Math.min(...prices), highPrice: Math.max(...prices), offerCount: prices.length }
        : { "@type": "Offer", price: prices[0] }),
      url: `${SITE_URL}${productPath(product)}`,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };
}

/** Every product's page. The text comes from its "Website page" form in Medusa; empty sections are left out. */
export default async function ProductPage(props: Props) {
  const product = await getProduct(props);
  const { page } = product;
  const show = {
    details: page.details.length > 0,
    inside: Boolean(page.about.title || page.about.items.length),
    how: page.howToUse.steps.length > 0,
    rituals: page.rituals.cards.length > 0,
    process: page.process.steps.length > 0,
    faq: page.faqs.length > 0,
  };
  const links = [
    show.details && { href: "#details", label: "Details" },
    show.inside && { href: "#inside", label: page.about.menuLabel || "About" },
    show.how && { href: "#how", label: "How to use" },
    show.rituals && { href: "#rituals", label: "Rituals" },
    show.process && { href: "#process", label: "How it's made" },
    { href: page.google ? "#voices" : "#reviews", label: "Reviews" },
    show.faq && { href: "#faq", label: "FAQ" },
  ].filter((l) => l !== false);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd(product)).replace(/</g, "\\u003c") }}
      />
      <Navbar />
      <PageTransition>
        <main className="bg-[#FAF6EE] text-[#2A1B18]">
          <section className="site-container pt-6 pb-[clamp(64px,8vw,104px)]">
            <nav aria-label="Breadcrumb" className="text-[13px] text-[#66544D] flex flex-wrap gap-2">
              <Link href="/" className="hover:text-[#7A1F2B]">Home</Link>
              <span>/</span>
              <Link href="/shop" className="hover:text-[#7A1F2B]">Products</Link>
              <span>/</span>
              <span className="text-[#2A1B18]">{product.title}</span>
            </nav>
            <div className="mt-6">
              <PackPurchase variant="product" product={product} />
            </div>
          </section>

          <ProductSubNav links={links} />
          {show.details && <DetailsSection details={page.details} />}
          {show.inside && <InsideSection content={page.about} />}
          {show.how && <HowToUseSection content={page.howToUse} />}
          {show.rituals && <RitualsSection content={page.rituals} />}
          {show.process && <ProcessSection content={page.process} />}
          {/* Google reviews are about Vistaaram as a whole; this product's own reviews follow. */}
          <VoicesSection title={page.google ? undefined : "What Customers Say About Vistaaram"} />
          <ProductReviews
            handle={product.handle}
            emptyText={`Bought the ${product.title}? Tell other devotees what you thought.`}
            placeholder={page.reviewHint || undefined}
          />
          {show.faq && <FaqList id="faq" eyebrow="Common questions" faqs={page.faqs} moreHref="/#faq" />}
          <ProductCards id="more-products" title="You might also like" exclude={product.handle} />
          <ComingSoonStrip />
        </main>
      </PageTransition>
      <Footer />
      {/* Room for the fixed add-to-cart bar on phones. */}
      <div className="min-[860px]:hidden h-[76px] bg-[#5A1520]" aria-hidden="true" />
    </>
  );
}
