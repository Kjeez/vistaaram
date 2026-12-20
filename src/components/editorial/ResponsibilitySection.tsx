import type { ReactNode } from "react";
import { Eyebrow, Title, containerClass } from "./ui";

/**
 * "Inspired by Nature. Rooted in Responsibility." Copy from Pankaaj's "Our Story - 1" notes.
 * TODO(content): Pankaaj will explain the "cause" angle on the next call; placement may change.
 */
const ITEMS: { n: string; title: string; text: string; icon: ReactNode }[] = [
  {
    n: "01",
    title: "Giving Temple Flowers a New Life",
    text: "We collect and recycle discarded temple flowers, transforming them into useful ingredients for our devotional products while helping reduce floral waste.",
    icon: (
      <>
        <circle cx="12" cy="12" r="2.4" />
        <path d="M12 9.6c0-2.6 1-4.6 0-6.1-1 1.5 0 3.5 0 6.1zM14.4 12c2.6 0 4.6 1 6.1 0-1.5-1-3.5 0-6.1 0zM12 14.4c0 2.6-1 4.6 0 6.1 1-1.5 0-3.5 0-6.1zM9.6 12c-2.6 0-4.6-1-6.1 0 1.5 1 3.5 0 6.1 0z" />
        <path d="M13.7 10.3c1.8-1.8 2.5-4 4.3-4.3-.3 1.8-2.5 2.5-4.3 4.3zM13.7 13.7c1.8 1.8 4 2.5 4.3 4.3-1.8-.3-2.5-2.5-4.3-4.3zM10.3 13.7c-1.8 1.8-2.5 4-4.3 4.3.3-1.8 2.5-2.5 4.3-4.3zM10.3 10.3C8.5 8.5 6.3 7.8 6 6c1.8.3 2.5 2.5 4.3 4.3z" />
      </>
    ),
  },
  {
    n: "02",
    title: "Supporting the Value of Every Cow (Gaumata)",
    text: "We use traditional cow dung as a natural resource, creating additional value that can support local farmers, gaushalas and the care of cows.",
    icon: (
      <>
        <path d="M5 7c-1.5 0-2.5-1-3-2.5C3.5 4.5 5 5 6 6M19 7c1.5 0 2.5-1 3-2.5C20.5 4.5 19 5 18 6" />
        <path d="M6 6c1.5-1 3.6-1.5 6-1.5S16.5 5 18 6c.4 2.6-.3 5-1.6 6.6L16 18a3 3 0 0 1-3 2.5h-2A3 3 0 0 1 8 18l-.4-5.4C6.3 11 5.6 8.6 6 6z" />
        <circle cx="10" cy="10" r=".6" fill="currentColor" />
        <circle cx="14" cy="10" r=".6" fill="currentColor" />
        <path d="M10 16.5h4" />
      </>
    ),
  },
  {
    n: "03",
    title: "Naturally Sourced Ingredients",
    text: "We source Himalayan botanicals, traditional resins, flowers and other natural-origin ingredients to create products inspired by nature and tradition.",
    icon: (
      <>
        <path d="M3 20l5.5-9 3.5 5 2.5-3.5L21 20z" />
        <path d="M12 3c2.6 1.6 3.2 4.6 1.4 6.6M12 3c-2.6 1.6-3.2 4.6-1.4 6.6M12 3v7" />
      </>
    ),
  },
];

export default function ResponsibilitySection({ id = "responsibility" }: { id?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="bg-[#FFFDF8] border-t border-[#EFE5D3] scroll-mt-20">
      <div className={`${containerClass} py-[clamp(72px,9vw,128px)]`}>
        <div className="text-center max-w-[720px] mx-auto">
          <Eyebrow>Our responsibility</Eyebrow>
          <Title id={`${id}-title`} className="mt-3.5 [text-wrap:balance]">
            Inspired by Nature. <span className="italic">Rooted in Responsibility.</span>
          </Title>
          <p className="text-[17px] sm:text-[18px] leading-[1.7] text-[#4A3A34] mt-6 [text-wrap:pretty]">
            At Vistaaram, we bring devotion closer to nature through traditional wisdom, natural ingredients and responsible sourcing.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {ITEMS.map((item) => (
            <article key={item.n} className="relative bg-[#FAF6EE] border border-[#E6D9C2] rounded-[10px] p-[clamp(24px,3vw,36px)] flex flex-col">
              <div className="flex items-center justify-between">
                <span className="w-14 h-14 rounded-full bg-[#7A1F2B] text-[#E2BE72] flex items-center justify-center">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {item.icon}
                  </svg>
                </span>
                <span className="font-display italic text-[40px] leading-none text-[#E8D7B2]" aria-hidden="true">
                  {item.n}
                </span>
              </div>
              <h3 className="font-display font-medium text-[24px] leading-[1.2] text-[#7A1F2B] mt-7">{item.title}</h3>
              <p className="text-[15px] leading-relaxed text-[#4A3A34] mt-3">{item.text}</p>
            </article>
          ))}
        </div>

        <div className="mt-14 text-center">
          <div className="flex items-center justify-center gap-3.5 text-[#C6A15B]" aria-hidden="true">
            <span className="w-16 h-px bg-[#C6A15B]" />
            <span className="text-[11px]">◆</span>
            <span className="w-16 h-px bg-[#C6A15B]" />
          </div>
          <p className="mt-6 font-display italic text-[clamp(24px,2.8vw,34px)] text-[#7A1F2B]">Rooted in Tradition. Thoughtful by Nature.</p>
        </div>
      </div>
    </section>
  );
}
