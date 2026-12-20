import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/sections/Navbar";
import Footer from "@/components/sections/Footer";
import PageTransition from "@/components/ui/PageTransition";
import { ArchImage } from "@/components/editorial/ProductSections";
import { StoryAddToCart } from "@/components/editorial/StoryClient";
import { Eyebrow, Title, containerClass } from "@/components/editorial/ui";
import { storePolicy } from "@/data/content";
import { HINDI_TAGLINE, storyPage } from "@/data/editorial";

export const metadata: Metadata = {
  title: "Our Story | Vistaaram",
  description:
    "How Vistaaram began: a search for more natural devotion, a family heritage in Uttarakhand, and a vision to take Devbhoomi to the world.",
  alternates: { canonical: "/story" },
};

const BODY = "text-[17px] sm:text-[18px] leading-[1.7] text-[#4A3A34] max-w-[520px] [text-wrap:pretty]";

/**
 * Stand-in for a photo that hasn't arrived yet. The label says which photo goes here.
 * TODO(content): replace each one with Pankaaj's photos.
 */
function PhotoPlaceholder({ label, className = "", dark = false, src }: { label: string; className?: string; dark?: boolean; src?: string }) {
  if (src) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image src={src} alt={label} fill sizes="(max-width: 900px) 92vw, 520px" className="object-cover" />
      </div>
    );
  }
  return (
    <div
      role="img"
      aria-label={`Photo coming soon: ${label}`}
      className={`relative flex flex-col items-center justify-center gap-3 overflow-hidden text-center px-6 ${
        dark ? "bg-[#6B1A25] text-[#E2BE72]" : "bg-gradient-to-b from-[#F3E7CF] to-[#E9D6B0] text-[#7A1F2B]"
      } ${className}`}
    >
      <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
        <path d="M12 3c1.8 2.3 2.7 4 2.7 5.4A2.7 2.7 0 0 1 12 11a2.7 2.7 0 0 1-2.7-2.6C9.3 7 10.2 5.3 12 3z" />
        <path d="M4 14h16c-.6 3.4-3.9 6-8 6s-7.4-2.6-8-6z" />
      </svg>
      <span className="text-[11px] uppercase tracking-[0.2em] font-semibold opacity-80">Photo coming soon</span>
      <span className="font-display italic text-[15px] opacity-70 max-w-[240px]">{label}</span>
    </div>
  );
}

function ChapterNumber({ n, light = false }: { n: number; light?: boolean }) {
  return (
    <div
      className={`font-display italic text-[clamp(72px,9vw,120px)] leading-[0.8] ${light ? "text-[#E2BE72]/40" : "text-[#E8D7B2]"}`}
      aria-hidden="true"
    >
      {String(n).padStart(2, "0")}
    </div>
  );
}

function Diamonds({ light = false }: { light?: boolean }) {
  const c = light ? "#E2BE72" : "#C6A15B";
  return (
    <div className="flex items-center justify-center gap-3.5" aria-hidden="true" style={{ color: c }}>
      <span className="w-16 h-px" style={{ background: c }} />
      <span className="text-[11px]">◆</span>
      <span className="w-16 h-px" style={{ background: c }} />
    </div>
  );
}

export default function StoryPage() {
  const { hero, chapters, founders, inspiration } = storyPage;
  const [beginning, heritage, opportunities, world] = chapters;

  return (
    <>
      <Navbar />
      <PageTransition>
        <main className="bg-[#FAF6EE] text-[#2A1B18]">
          {/* Hero */}
          {/* Hero, with the same slowly turning mandala slice as the homepage hero. */}
          <div className="relative overflow-hidden">
          <div className="absolute inset-y-0 right-0 w-[140px] pointer-events-none select-none z-0 hidden md:block" aria-hidden="true">
            <div className="absolute top-1/2 right-0 w-[320px] h-[320px] translate-x-[58%] -translate-y-1/2 opacity-[0.32]">
              <Image
                src="/images/circle_design.png"
                alt=""
                fill
                sizes="320px"
                className="object-contain motion-safe:animate-[spin_90s_linear_infinite]"
              />
            </div>
          </div>
          <section
            className={`relative z-[1] ${containerClass} pt-[clamp(48px,7vw,96px)] pb-[clamp(72px,9vw,128px)] grid grid-cols-1 min-[900px]:grid-cols-2 gap-[clamp(48px,7vw,104px)] items-center`}
          >
            <div>
              <p className="flex items-center gap-3.5 text-[12px] tracking-[0.24em] uppercase text-[#8A6526] font-semibold">
                <span className="w-9 h-px bg-[#C6A15B]" />
                Our Story
              </p>
              <h1 className="font-display font-medium text-[clamp(46px,6.4vw,92px)] leading-[1] tracking-[-0.02em] text-[#7A1F2B] mt-7">
                {hero.title}
                <br />
                <span className="italic">{hero.titleAccent}</span>
              </h1>
              <p lang="hi" className="font-hindi text-[clamp(20px,2vw,26px)] text-[#8A6526] mt-7">
                {HINDI_TAGLINE}
              </p>
              <p className="text-[18px] leading-[1.65] text-[#66544D] max-w-[460px] mt-5 [text-wrap:pretty]">{hero.intro}</p>
              <nav aria-label="Chapters" className="mt-11 max-w-[440px] flex flex-col border-t border-[#E6D9C2]">
                {[...chapters.map((c) => ({ id: c.id, title: c.title })), { id: "founders", title: "The Founders" }, { id: "inspiration", title: "Our Inspiration" }].map(
                  (c, i) => (
                    <a
                      key={c.id}
                      href={`#${c.id}`}
                      className="flex gap-[18px] items-baseline py-[13px] border-b border-[#E6D9C2] text-[#2A1B18] hover:text-[#7A1F2B] transition-colors"
                    >
                      <span className="font-display italic text-[#8A6526] w-[22px]">{String(i + 1).padStart(2, "0")}</span>
                      <span className="flex-1">{c.title}</span>
                      <span className="text-[#C6A15B]" aria-hidden="true">
                        ↓
                      </span>
                    </a>
                  ),
                )}
              </nav>
            </div>
            <div className="w-full max-w-[480px] mx-auto">
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-[240px] rounded-b-md border border-[#D9C49A]">
                <Image src={hero.image} alt={hero.photo} fill priority sizes="(max-width: 900px) 92vw, 480px" className="object-cover" />
              </div>
            </div>
          </section>
          </div>

          {/* 01 The Beginning */}
          <section id="beginning" className="bg-[#FFFDF8] border-t border-[#EFE5D3] scroll-mt-20">
            <div
              className={`${containerClass} pt-[clamp(80px,10vw,144px)] pb-[clamp(48px,6vw,80px)] grid grid-cols-1 min-[900px]:grid-cols-2 gap-[clamp(48px,7vw,104px)] items-center`}
            >
              <PhotoPlaceholder label={beginning.photo} src={beginning.image} className="aspect-[5/4] rounded-md" />
              <div>
                <ChapterNumber n={1} />
                <Title className="mt-5 !text-[clamp(36px,4.4vw,58px)]">{beginning.title}</Title>
                <p className={`${BODY} mt-6`}>{beginning.paragraphs[0]}</p>
              </div>
            </div>
            <div className="mx-auto max-w-[1000px] px-5 pb-[clamp(80px,10vw,144px)] text-center">
              <Diamonds />
              <p className="mt-8 text-[13px] tracking-[0.22em] uppercase text-[#8A6526] font-semibold">We asked ourselves</p>
              <blockquote className="mt-5 font-display italic font-normal text-[clamp(30px,4.6vw,60px)] leading-[1.18] text-[#7A1F2B] [text-wrap:balance]">
                “{beginning.quote}”
              </blockquote>
              <p className="mt-8 text-[18px] leading-[1.7] text-[#4A3A34] max-w-[620px] mx-auto [text-wrap:pretty]">{beginning.paragraphs[1]}</p>
            </div>
          </section>

          {/* 02 Inspired by Our Heritage */}
          <section id="heritage" className="bg-[#FAF6EE] scroll-mt-20">
            <div
              className={`${containerClass} py-[clamp(80px,10vw,144px)] grid grid-cols-1 min-[900px]:grid-cols-2 gap-[clamp(48px,7vw,104px)] items-center`}
            >
              <div>
                <ChapterNumber n={2} />
                <Title className="mt-5 !text-[clamp(36px,4.4vw,58px)]">{heritage.title}</Title>
                {heritage.paragraphs.map((p, i) => (
                  <p key={i} className={`${BODY} ${i === 0 ? "mt-6" : "mt-[18px]"}`}>
                    {p}
                  </p>
                ))}
              </div>
              <div className="relative w-[calc(100%-22px)] min-[900px]:w-full max-w-[460px] mx-auto mr-[22px] min-[900px]:mr-auto">
                <div className="absolute top-[22px] left-[22px] -right-[22px] -bottom-[22px] border border-[#C6A15B] rounded-md" aria-hidden="true" />
                <PhotoPlaceholder label={heritage.photo} src={heritage.image} className="aspect-[4/5] rounded-md" />
              </div>
            </div>
          </section>

          {/* 03 Creating Opportunities */}
          <section id="opportunities" className="bg-[#FFFDF8] border-t border-[#EFE5D3] scroll-mt-20">
            <div
              className={`${containerClass} py-[clamp(80px,10vw,144px)] grid grid-cols-1 min-[900px]:grid-cols-2 gap-[clamp(48px,7vw,104px)] items-center`}
            >
              <PhotoPlaceholder label={opportunities.photo} src={opportunities.image} className="aspect-[5/4] rounded-md min-[900px]:order-none order-2" />
              <div>
                <ChapterNumber n={3} />
                <Title className="mt-5 !text-[clamp(36px,4.4vw,58px)]">{opportunities.title}</Title>
                {opportunities.paragraphs.map((p, i) => (
                  <p key={i} className={`${BODY} ${i === 0 ? "mt-6" : "mt-[18px]"}`}>
                    {p}
                  </p>
                ))}
              </div>
            </div>
          </section>

          {/* 04 From Devbhoomi to the World */}
          <section id="world" className="bg-[#561520] scroll-mt-20">
            <div
              className={`${containerClass} py-[clamp(80px,10vw,144px)] grid grid-cols-1 min-[900px]:grid-cols-2 gap-[clamp(48px,7vw,104px)] items-center`}
            >
              <div>
                <ChapterNumber n={4} light />
                <Title light className="mt-5 !text-[clamp(36px,4.4vw,58px)]">
                  {world.title}
                </Title>
                <p className="font-display italic text-[24px] text-[#E2BE72] mt-6">{world.lead}</p>
                {world.paragraphs.map((p, i) => (
                  <p key={i} className="text-[17px] sm:text-[18px] leading-[1.7] text-[#EAD8C8] max-w-[520px] mt-4 [text-wrap:pretty]">
                    {p}
                  </p>
                ))}
                <p className="mt-10 pt-7 border-t border-[#E2BE72]/35 font-display text-[clamp(24px,2.6vw,32px)] leading-[1.25] text-[#FAF1E4] max-w-[520px]">
                  {world.closing}
                </p>
              </div>
              <PhotoPlaceholder label={world.photo} src={world.image} dark className="aspect-[4/5] max-w-[460px] w-full mx-auto rounded-md border border-[#E2BE72]/30" />
            </div>
          </section>

          {/* Founders */}
          <section id="founders" className="bg-[#FAF6EE] scroll-mt-20" aria-labelledby="founders-title">
            <div className={`${containerClass} py-[clamp(80px,10vw,144px)]`}>
              <div className="text-center">
                <Eyebrow>The people behind Vistaaram</Eyebrow>
                <Title id="founders-title" className="mt-3.5">
                  Founders
                </Title>
              </div>
              <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
                {founders.map((f) => (
                  <article key={f.name} className="bg-[#FFFDF8] border border-[#E6D9C2] rounded-[10px] overflow-hidden flex flex-col">
                    <PhotoPlaceholder label={`Portrait of ${f.name}`} src={f.image} className="aspect-square" />
                    <div className="p-[clamp(24px,3vw,36px)] flex flex-col flex-1">
                      <h3 className="font-display font-medium text-[30px] text-[#7A1F2B]">{f.name}</h3>
                      <p className="text-[16px] leading-[1.7] text-[#4A3A34] mt-4 flex-1 [text-wrap:pretty]">{f.bio}</p>
                      <div className="flex flex-wrap gap-3 mt-7 pt-6 border-t border-[#EFE5D3]">
                        {f.links.map((l) => (
                          <a
                            key={l.label}
                            href={l.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="h-10 px-5 rounded-full border border-[#D9C49A] text-[14px] font-medium text-[#7A1F2B] flex items-center hover:border-[#7A1F2B] transition-colors"
                          >
                            {l.label} ↗
                          </a>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* Our Inspiration */}
          <section id="inspiration" className="bg-[#FFFDF8] border-t border-[#EFE5D3] scroll-mt-20" aria-labelledby="inspiration-title">
            <div
              className={`${containerClass} py-[clamp(80px,10vw,144px)] grid grid-cols-1 min-[900px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-[clamp(48px,6vw,88px)] items-center`}
            >
              <div className="w-full max-w-[400px] mx-auto">
                <div className="relative aspect-[4/5] rounded-t-[200px] rounded-b-md overflow-hidden border border-[#D9C49A] bg-[#E6D9C2]">
                  <Image
                    src={inspiration.image}
                    alt={`${inspiration.name} speaking at a religious gathering`}
                    fill
                    sizes="(max-width: 900px) 90vw, 400px"
                    className="object-cover object-[48%_center]"
                  />
                </div>
                <p className="mt-5 text-center font-display italic text-[#66544D] text-[15px]">In loving memory</p>
              </div>
              <div>
                <Eyebrow>Our Inspiration</Eyebrow>
                <Title id="inspiration-title" className="mt-3.5 !text-[clamp(32px,3.8vw,50px)]">
                  {inspiration.name}
                </Title>
                {inspiration.paragraphs.map((p, i) => (
                  <p key={i} className={`${BODY} ${i === 0 ? "mt-6" : "mt-4"}`}>
                    {p.includes("Ashutosh Sewa Samiti") ? (
                      <>
                        {p.split("Ashutosh Sewa Samiti")[0]}
                        <strong className="font-semibold text-[#2A1B18]">Ashutosh Sewa Samiti</strong>
                        {p.split("Ashutosh Sewa Samiti")[1]}
                      </>
                    ) : (
                      p
                    )}
                  </p>
                ))}
                <blockquote className="mt-9 pt-7 border-t border-[#D9C49A] max-w-[520px]">
                  <p className="font-display italic text-[clamp(24px,2.6vw,32px)] leading-[1.3] text-[#7A1F2B]">{inspiration.closing}</p>
                  <footer className="mt-4 text-[14px] tracking-[0.12em] uppercase text-[#8A6526] font-semibold">— {inspiration.signedBy}</footer>
                </blockquote>
              </div>
            </div>
          </section>

          {/* Final CTA */}
          <section className="bg-[#7A1F2B]">
            <div
              className={`${containerClass} py-[clamp(72px,9vw,120px)] grid grid-cols-1 min-[900px]:grid-cols-2 gap-[clamp(48px,6vw,88px)] items-center`}
            >
              <div>
                <h2 className="font-display font-medium text-[clamp(40px,5vw,68px)] leading-[1.04] text-[#FAF1E4] [text-wrap:balance]">
                  Bring Devbhoomi into your home
                </h2>
                <p lang="hi" className="font-hindi text-[clamp(20px,2vw,24px)] text-[#E2BE72] mt-[22px]">
                  {HINDI_TAGLINE}
                </p>
                <div className="flex flex-wrap gap-3.5 mt-10">
                  <StoryAddToCart />
                  <Link
                    href="/shop"
                    className="h-[54px] px-[30px] rounded-full border border-[#FAF1E4]/60 text-[#FAF1E4] font-semibold text-[14px] tracking-[0.12em] uppercase flex items-center hover:bg-[#FAF1E4]/10 transition-colors"
                  >
                    See all products
                  </Link>
                </div>
                <p className="text-[14px] text-[#EAD8C8] mt-[22px]">
                  Free shipping above ₹{storePolicy.freeShippingThreshold} · Dispatch in 24 hours
                </p>
              </div>
              <ArchImage src="/images/story-cta-rishikesh.jpg" alt="Vistaaram Sambrani Hawan Cup by the Ganga in Rishikesh" dark maxW="max-w-[560px]" aspect="aspect-square" position="object-[22%_center]" />
            </div>
          </section>
        </main>
      </PageTransition>
      <Footer />
    </>
  );
}
