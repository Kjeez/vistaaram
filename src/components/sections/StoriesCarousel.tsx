"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ReelCard, { type Reel } from "./ReelCard";
import ReelPopup from "./ReelPopup";

gsap.registerPlugin(ScrollTrigger);

function InstagramIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white drop-shadow-md">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
    </svg>
  );
}

// Pankaaj's reels, in his order (Dec 18 PDF).
const INSTAGRAM_URL = "https://www.instagram.com/vistaaram.in/";

// TODO(content): add `video: "/videos/reels/reel-N.mp4"` and `poster` for each once Pankaaj sends the original MP4s;
// those then play in the popup. Without one, the card shows the Instagram cover and links to the reel.
const REELS: Reel[] = [
  { id: "Dg-p8n0zfX4" },
  { id: "DecCezzzY7f" },
  { id: "DewfkyrzlXU" },
  { id: "Dbx9wzuTeGB" },
  { id: "DeBNsI5zGgh" },
  { id: "DaxR4-qzdKF" },
];

export default function StoriesCarousel() {
  const sectionRef = useRef<HTMLElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  // Index into `playable` of the video open in the popup.
  const [open, setOpen] = useState<number | null>(null);
  const playable = REELS.filter((r) => r.video);

  useGSAP(
    () => {
      gsap.from(".animate-in", {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          toggleActions: "play none none none",
        },
        y: 40,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: "power3.out",
      });
    },
    { scope: sectionRef }
  );

  const scrollLeft = () => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: -320, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: 320, behavior: "smooth" });
    }
  };

  return (
    <section id="stories" ref={sectionRef} className="relative w-full pt-16 pb-6 md:pt-24 md:pb-8 bg-[#FAF6EE] overflow-hidden">
      
      <div className="relative z-10 mx-auto max-w-[1440px] px-4 md:px-8 flex flex-col items-center">
        
        {/* Header */}
        <div className="animate-in flex flex-row items-center justify-center w-full gap-4 md:gap-8 mb-12">
          <div className="hidden md:flex flex-1 max-w-[150px] items-center gap-2">
            <span className="w-1.5 h-1.5 rotate-45 bg-[#C9A24B]" />
            <span className="h-px bg-[#C9A24B]/50 w-full" />
          </div>
          
          <h2 className="font-display font-semibold text-[#7A1F2B] text-[22px] md:text-[32px] lg:text-[40px] text-center leading-tight">
            Stories Behind Vistaaram
          </h2>

          <div className="hidden md:flex flex-1 max-w-[150px] items-center gap-2 flex-row-reverse">
            <span className="w-1.5 h-1.5 rotate-45 bg-[#C9A24B]" />
            <span className="h-px bg-[#C9A24B]/50 w-full" />
          </div>
        </div>

        {/* Carousel Area */}
        <div className="animate-in relative w-full max-w-[1300px]">
          
          {/* Nav Buttons */}
          <button 
            onClick={scrollLeft}
            className="hidden md:flex absolute left-[-20px] lg:left-[-50px] top-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full items-center justify-center shadow-lg border border-[#C9A24B]/20 text-[#7A1F2B] hover:scale-105 transition-transform z-20"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
          </button>

          <button 
            onClick={scrollRight}
            className="hidden md:flex absolute right-[-20px] lg:right-[-50px] top-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full items-center justify-center shadow-lg border border-[#C9A24B]/20 text-[#7A1F2B] hover:scale-105 transition-transform z-20"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </button>

          {/* Cards Track */}
          <div 
            ref={sliderRef}
            className="flex gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide py-4 px-2"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {REELS.map((reel, i) => (
              <ReelCard key={reel.id} reel={reel} index={i} onOpen={() => setOpen(playable.indexOf(reel))} />
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="animate-in mt-12 relative z-10">
          <a 
            href={INSTAGRAM_URL} 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-3 bg-[#7A1F2B] hover:bg-[#5A1520] text-white font-semibold text-[12px] md:text-[13px] tracking-[0.1em] uppercase py-3.5 px-8 rounded-full transition-colors duration-300 shadow-lg"
          >
            <InstagramIcon />
            <span>Follow @vistaaram.in on Instagram →</span>
          </a>
        </div>

      </div>

      {open !== null && playable[open] && (
        <ReelPopup
          reel={playable[open]}
          onClose={() => setOpen(null)}
          onPrev={open > 0 ? () => setOpen(open - 1) : undefined}
          onNext={open < playable.length - 1 ? () => setOpen(open + 1) : undefined}
        />
      )}
    </section>
  );
}
