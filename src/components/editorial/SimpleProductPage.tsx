import Link from "next/link";
import Navbar from "@/components/sections/Navbar";
import Footer from "@/components/sections/Footer";
import PageTransition from "@/components/ui/PageTransition";
import ProductCards from "./ProductCards";
import SimpleBuyBox from "./SimpleBuyBox";
import SimpleGallery from "./SimpleGallery";
import { Eyebrow, containerClass } from "./ui";
import { shopTrust, type SimpleProduct } from "@/data/editorial";
import { SITE_URL } from "@/lib/site";

/** Product page for a single-price product (Dhuni, Cotton Wick): gallery, price, buy box, details, specs, FAQs. */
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

            <div className="mt-8 grid grid-cols-1 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-[clamp(32px,4.5vw,64px)] items-start">
              <SimpleGallery images={product.gallery} badge="New" />

              <div className="md:pt-4">
                <Eyebrow>{product.category}</Eyebrow>
                <h1 className="font-display font-medium text-[clamp(34px,4.4vw,52px)] leading-[1.08] text-[#2A1B18] mt-3">{product.name}</h1>
                <p className="mt-4 flex items-baseline gap-3">
                  <span className="text-[30px] font-semibold text-[#2A1B18]">₹{product.price}</span>
                  {product.mrp && <span className="text-[18px] text-[#8E8783] line-through">₹{product.mrp}</span>}
                </p>
                <p className="text-[13px] text-[#66544D]">Inclusive of all taxes</p>
                <p className="text-[17px] leading-relaxed text-[#4A3A34] mt-5">{product.description}</p>

                <div className="mt-8 rounded-xl border border-[#E6D9C2] bg-[#FFFDF8] p-6">
                  <SimpleBuyBox product={product} />
                </div>

                <ul className="mt-7 grid grid-cols-2 gap-x-5 gap-y-3">
                  {product.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-[15px] text-[#2A1B18]">
                      <span className="text-[#C6A15B] mt-0.5" aria-hidden="true">✦</span>
                      {h}
                    </li>
                  ))}
                </ul>

                <div className="mt-8 pt-7 border-t border-[#E6D9C2] grid grid-cols-2 gap-x-5 gap-y-5">
                  {shopTrust.map((t) => (
                    <div key={t.title}>
                      <p className="text-[15px] font-semibold text-[#2A1B18]">{t.title}</p>
                      <p className="text-[13px] text-[#66544D] mt-0.5">{t.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="bg-[#FFFDF8] border-t border-[#EFE5D3]">
            <div className={`${containerClass} py-[clamp(56px,7vw,96px)] grid grid-cols-1 md:grid-cols-2 gap-[clamp(40px,6vw,88px)]`}>
              <div>
                <Eyebrow>About</Eyebrow>
                <h2 className="font-display font-medium text-[32px] text-[#2A1B18] mt-3">Made for your daily puja</h2>
                {product.about.map((para) => (
                  <p key={para} className="text-[16px] leading-relaxed text-[#4A3A34] mt-4">{para}</p>
                ))}
              </div>
              <div>
                <Eyebrow>How to use</Eyebrow>
                <ol className="mt-5 space-y-4">
                  {product.howToUse.map((step, i) => (
                    <li key={step} className="flex gap-4">
                      <span className="shrink-0 w-8 h-8 rounded-full bg-[#7A1F2B] text-[#FAF1E4] font-display text-[15px] flex items-center justify-center">
                        {i + 1}
                      </span>
                      <span className="text-[16px] leading-relaxed text-[#2A1B18] pt-0.5">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>

          <section className="border-t border-[#EFE5D3]">
            <div className={`${containerClass} py-[clamp(56px,7vw,96px)] grid grid-cols-1 md:grid-cols-2 gap-[clamp(40px,6vw,88px)]`}>
              <div>
                <Eyebrow>Specifications</Eyebrow>
                <h2 className="font-display font-medium text-[32px] text-[#2A1B18] mt-3">Product details</h2>
                <dl className="mt-6 border-t border-[#E6D9C2]">
                  {product.specs.map((sp) => (
                    <div key={sp.label} className="grid grid-cols-[120px_1fr] gap-4 py-3.5 border-b border-[#E6D9C2]">
                      <dt className="text-[14px] font-semibold text-[#7A1F2B]">{sp.label}</dt>
                      <dd className="text-[15px] text-[#2A1B18]">{sp.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div>
                <Eyebrow>Questions</Eyebrow>
                <h2 className="font-display font-medium text-[32px] text-[#2A1B18] mt-3">Good to know</h2>
                <div className="mt-6 border-t border-[#E6D9C2]">
                  {product.faqs.map((f) => (
                    <details key={f.q} className="group border-b border-[#E6D9C2] py-4">
                      <summary className="flex items-center justify-between gap-4 cursor-pointer list-none text-[16px] font-medium text-[#2A1B18]">
                        {f.q}
                        <span className="text-[#7A1F2B] text-[20px] transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                      </summary>
                      <p className="text-[15px] leading-relaxed text-[#4A3A34] mt-3">{f.a}</p>
                    </details>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <ProductCards id="more-products" />
        </main>
      </PageTransition>
      <Footer />
    </>
  );
}
