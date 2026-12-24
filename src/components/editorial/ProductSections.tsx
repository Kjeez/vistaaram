import Image from "next/image";
import Link from "next/link";
import ReviewSlider from "./ReviewSlider";
import { comingSoonContent } from "@/data/content";
import { googleReviews, howToUseSteps, insideContent, processSteps, sambraniDetails, ritualCards, socialProof } from "@/data/editorial";
import { Eyebrow, RuledItem, Title, containerClass, textLinkClass } from "./ui";

const SECTION_PAD = "py-[clamp(72px,9vw,128px)]";

const SAMBRANI_NAV = [
  { href: "#details", label: "Details" },
  { href: "#inside", label: "What's inside" },
  { href: "#how", label: "How to use" },
  { href: "#rituals", label: "Rituals" },
  { href: "#process", label: "How it's made" },
  { href: "#voices", label: "Reviews" },
  { href: "#faq", label: "FAQ" },
];

/** In-page section links; sticks under the main navbar. */
export function ProductSubNav({ links = SAMBRANI_NAV }: { links?: { href: string; label: string }[] }) {
  return (
    <nav aria-label="Product sections" className="sticky top-[64px] sm:top-[72px] z-30 bg-[#FAF6EE] border-y border-[#E6D9C2]">
      <div className={`${containerClass} flex gap-7 overflow-x-auto whitespace-nowrap text-[14px] font-medium [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}>
        {links.map((l) => (
          <a key={l.href} href={l.href} className="py-4 text-[#2A1B18] hover:text-[#7A1F2B] transition-colors">
            {l.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

/** Product facts table. Defaults to the Sambrani ingredients and pack facts, as printed on the back of the box. */
export function DetailsSection({ details = sambraniDetails }: { details?: { label: string; value: string }[] }) {
  return (
    <section id="details" className="scroll-mt-[130px]">
      <div className={`${containerClass} py-[clamp(56px,7vw,96px)]`}>
        <Eyebrow>Details</Eyebrow>
        <Title size="sm" className="mt-3">Product details</Title>
        <dl className="mt-6 border-t border-[#E6D9C2]">
          {details.map((d) => (
            <div key={d.label} className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-x-6 gap-y-1 py-4 border-b border-[#E6D9C2]">
              <dt className="text-[14px] font-semibold text-[#7A1F2B] sm:pt-0.5">{d.label}</dt>
              <dd className="text-[16px] leading-relaxed text-[#2A1B18]">{d.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

type InsideContent = { eyebrow: string; title: string[]; intro: string; items: { n: string; title: string; text?: string }[] };

export function InsideSection({ content = insideContent }: { content?: InsideContent }) {
  return (
    <section id="inside" className="bg-[#FFFDF8] scroll-mt-[130px]">
      <div className={`${containerClass} ${SECTION_PAD}`}>
        <Eyebrow>{content.eyebrow}</Eyebrow>
        <Title size="xl" className="mt-3.5">
          {content.title[0]}
          <br />
          {content.title[1]}
        </Title>
        <p className="text-[18px] leading-[1.65] text-[#4A3A34] mt-5 max-w-[560px]">{content.intro}</p>
        <div className="mt-14 grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-x-10 gap-y-9">
          {content.items.map((it) => (
            <RuledItem key={it.title} n={it.n} title={it.title} text={it.text} />
          ))}
        </div>
      </div>
    </section>
  );
}

/** Arched photo with an offset gold outline, used on the product and story pages. */
export function ArchImage({ src, alt, maxW = "max-w-[400px]", dark = false, priority = false, aspect = "aspect-[4/5]", position = "" }: { src: string; alt: string; maxW?: string; dark?: boolean; priority?: boolean; aspect?: string; position?: string }) {
  return (
    <div className={`relative w-full ${maxW} justify-self-center mx-auto`}>
      <div className={`absolute -inset-3.5 border rounded-[999px_999px_16px_16px] pointer-events-none ${dark ? "border-[#E2BE72]/60" : "border-[#C6A15B]"}`} />
      <div className={`relative ${aspect} rounded-[999px_999px_10px_10px] overflow-hidden ${dark ? "bg-[#561520]" : "bg-[#EFE5D3]"}`}>
        <Image src={src} alt={alt} fill priority={priority} sizes="(max-width: 860px) 90vw, 600px" className={`object-cover ${position}`} />
      </div>
    </div>
  );
}

export function HowToUseSection({
  steps = howToUseSteps,
  title = "Three steps to a fragrant puja",
  image = { src: "/images/how-to-use-altar.jpg", alt: "Sambrani Hawan Cup smoking on a puja thali beside the Vistaaram box" },
}: {
  steps?: { title: string; text?: string }[];
  title?: string;
  image?: { src: string; alt: string };
}) {
  return (
    <section id="how" className="bg-[#FAF6EE] scroll-mt-[130px]">
      <div className={`${containerClass} ${SECTION_PAD} grid grid-cols-1 min-[860px]:grid-cols-2 gap-[clamp(48px,7vw,104px)] items-center`}>
        <ArchImage src={image.src} alt={image.alt} />
        <div>
          <Eyebrow>How to use</Eyebrow>
          <Title className="mt-3.5">{title}</Title>
          <ol className="mt-10 flex flex-col">
            {steps.map((s, i) => (
              <li key={s.title} className={`flex gap-6 py-[22px] border-t border-[#D9C49A] ${i === steps.length - 1 ? "border-b" : ""}`}>
                <span className="font-display italic text-[34px] leading-none text-[#8A6526] w-10 shrink-0">{i + 1}</span>
                <div>
                  <div className="font-display text-[22px] text-[#2A1B18]">{s.title}</div>
                  {s.text && <div className="text-[15px] text-[#66544D] mt-1">{s.text}</div>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function RitualsSection() {
  return (
    <section id="rituals" className="bg-[#FFFDF8] border-t border-[#EFE5D3] scroll-mt-[130px]">
      <div className={`${containerClass} ${SECTION_PAD}`}>
        <div className="flex flex-wrap justify-between items-end gap-x-10 gap-y-4">
          <Title>For Every Ritual</Title>
          <p className="text-[16px] leading-relaxed text-[#4A3A34] max-w-[380px]">
            Bring purity, positivity and divine energy into every moment of your life.
          </p>
        </div>
        <div className="mt-11 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-9">
          {ritualCards.map((r) => (
            <figure key={r.title}>
              <div className="relative aspect-[4/5] rounded-md overflow-hidden bg-[#EFE5D3]">
                <Image src={r.image} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="object-cover" />
              </div>
              <figcaption>
                <h3 className="font-display font-medium text-[22px] text-[#2A1B18] mt-[18px]">{r.title}</h3>
                <p className="text-[15px] leading-[1.55] text-[#66544D] mt-1.5">{r.text}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ProcessSection() {
  return (
    <section id="process" className="bg-[#561520] scroll-mt-[130px] grid grid-cols-1 min-[960px]:grid-cols-2">
      <div className="relative min-h-[clamp(320px,40vw,640px)] bg-[#3A0E15]">
        <Image src="/images/process_step_4.jpg" alt="Hands filling a hawan cup" fill sizes="(max-width: 960px) 100vw, 50vw" className="object-cover" />
      </div>
      <div className="px-[clamp(24px,6vw,88px)] py-[clamp(56px,7vw,104px)]">
        <Eyebrow light>Devbhoomi to your home</Eyebrow>
        <Title light className="mt-3.5 !text-[clamp(36px,4.2vw,54px)]">Our Process</Title>
        <ol className="mt-9 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-x-8 gap-y-6">
          {processSteps.map((s, i) => (
            <li key={s.title} className="border-t border-[#E2BE72]/35 pt-4">
              <span className="font-display italic text-[#E2BE72]">{String(i + 1).padStart(2, "0")}</span>
              <div className="font-display text-[19px] text-[#FAF1E4] mt-1">{s.title}</div>
              <div className="text-[14px] leading-[1.55] text-[#EAD8C8] mt-1">{s.text}</div>
            </li>
          ))}
        </ol>
        <Link href="/story" className="inline-block mt-9 text-[15px] font-medium text-[#E2BE72] border-b border-[#E2BE72]/60 pb-0.5 hover:text-[#F1D48F]">
          Read the full story →
        </Link>
      </div>
    </section>
  );
}

function GoogleG() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export function VoicesSection({ id = "voices", title = "What Our Customers Say" }: { id?: string; title?: string } = {}) {
  const stats = [
    { value: socialProof.homes, label: "homes worldwide" },
    { value: socialProof.rating, star: true, label: `from ${socialProof.googleReviewCount} Google reviews` },
  ];
  return (
    <section id={id} className="bg-[#FAF6EE] scroll-mt-[130px]">
      <div className={`${containerClass} pt-[clamp(72px,9vw,128px)] pb-8`}>
        <div className="flex flex-wrap justify-between items-end gap-x-12 gap-y-7">
          <div>
            <Eyebrow>Real reviews from across the world</Eyebrow>
            <Title className="mt-3.5">{title}</Title>
          </div>
          <div className="flex flex-wrap gap-x-10 gap-y-5">
            {stats.map((s) => (
              <div key={s.label}>
                <div className="font-display text-[36px] text-[#2A1B18] leading-none">
                  {s.value}
                  {s.star && <span className="text-[18px] text-[#B98A2E]"> ★</span>}
                </div>
                <div className="text-[13px] text-[#66544D] mt-1.5">{s.label}</div>
              </div>
            ))}
            <a
              href={socialProof.googleReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="self-center inline-flex items-center gap-2.5 rounded-full border border-[#D9C49A] bg-white px-5 py-2.5 text-[14px] font-medium text-[#2A1B18] hover:border-[#7A1F2B] transition-colors"
            >
              <GoogleG />
              Read all reviews on Google →
            </a>
          </div>
        </div>
        <div className="mt-10 md:mt-12">
        <ReviewSlider label="Google reviews of Vistaaram">
          {googleReviews.map((r) => (
            <article key={r.name} className="bg-[#FFFDF8] border border-[#E6D9C2] rounded-[10px] p-[26px] flex flex-col">
              <div className="flex items-center justify-between">
                <span className="text-[#E0A526] tracking-[2px] text-[15px]" aria-label="5 out of 5 stars">
                  ★★★★★
                </span>
                <GoogleG />
              </div>
              <p className="text-[15px] leading-relaxed text-[#2A1B18] mt-4 flex-1">{r.text}</p>
              <div className="flex items-center gap-3 mt-6 pt-5 border-t border-[#EFE5D3]">
                <span className="w-10 h-10 rounded-full bg-[#7A1F2B] text-[#FAF1E4] font-display text-[17px] flex items-center justify-center" aria-hidden="true">
                  {r.name.charAt(0)}
                </span>
                <div>
                  <div className="font-display text-[17px] text-[#7A1F2B] leading-tight">{r.name}</div>
                  <div className="text-[12px] text-[#66544D] mt-0.5">Google review</div>
                </div>
              </div>
            </article>
          ))}
        </ReviewSlider>
        </div>
      </div>
    </section>
  );
}

/** Three upcoming products in a compact row, linking to the shop. */
export function ComingSoonStrip() {
  return (
    <section className="bg-[#FAF6EE] border-t border-[#EFE5D3]">
      <div className={`${containerClass} py-[clamp(64px,8vw,96px)]`}>
        <div className="flex flex-wrap justify-between items-end gap-4">
          <Title size="sm">Launching soon</Title>
          <Link href="/shop" className={textLinkClass}>
            Visit the shop →
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {comingSoonContent.items.map((item) => (
            <Link key={item.name} href="/shop#coming-soon" className="group flex gap-4 items-center text-[#2A1B18]">
              <div className="relative w-24 h-24 shrink-0 rounded-md overflow-hidden bg-[#EFE5D3]">
                {item.image ? (
                  <Image src={item.image} alt="" fill sizes="96px" className="object-cover" />
                ) : (
                  <Image src="/images/diya.png" alt="" fill sizes="96px" className="object-contain p-5 opacity-80" />
                )}
              </div>
              <div>
                <div className="font-display text-[19px] group-hover:text-[#7A1F2B] transition-colors">{item.name}</div>
                <div className="text-[13px] text-[#66544D] mt-1">Notify me on WhatsApp →</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
