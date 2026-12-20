import Navbar from "@/components/sections/Navbar";
import HeroSlider from "@/components/sections/HeroSlider";
import WhyVistaaram from "@/components/sections/WhyVistaaram";
import PahadiDivider from "@/components/ui/PahadiDivider";
import ProductCards from "@/components/editorial/ProductCards";
import GlobeSection from "@/components/editorial/GlobeSection";
import Process from "@/components/sections/Process";
import ResponsibilitySection from "@/components/editorial/ResponsibilitySection";
import Rituals from "@/components/sections/Rituals";
import { VoicesSection } from "@/components/editorial/ProductSections";
import StoriesCarousel from "@/components/sections/StoriesCarousel";
import FAQ from "@/components/sections/FAQ";
import ComingSoon from "@/components/sections/ComingSoon";
import Footer from "@/components/sections/Footer";
import { faqContent } from "@/data/content";

// FAQ rich results in Google; mirrors the questions rendered by <FAQ />.
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqContent.faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
      />
      <Navbar />
      <main>
        <HeroSlider />
        <WhyVistaaram />
        <ProductCards />
        <Process />
        <ResponsibilitySection />
        <GlobeSection id="story" />
        <Rituals />
        <VoicesSection id="testimonials" />
        <StoriesCarousel />
        <PahadiDivider className="hidden md:block py-4 bg-cream" />
        <FAQ />
        <PahadiDivider className="hidden md:block py-4 bg-cream" />
        <ComingSoon />
      </main>
      <Footer />
    </>
  );
}
