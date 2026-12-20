"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * One-row slider for the Google review cards: arrows, swipe/scroll snapping, and a slow auto-advance
 * that pauses on hover/focus and is off for people who prefer reduced motion.
 */
export default function ReviewSlider({ children, label = "Customer reviews" }: { children: ReactNode; label?: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [paused, setPaused] = useState(false);
  // Time of the last arrow click; auto-advance waits a while after one.
  const lastManual = useRef(0);

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 4);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  }, []);

  // One card width plus the gap.
  const step = () => {
    const el = trackRef.current;
    const card = el?.firstElementChild as HTMLElement | null;
    return card ? card.offsetWidth + parseFloat(getComputedStyle(el!).columnGap || "0") : 320;
  };

  const go = useCallback((dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    if (dir === 1 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) {
      el.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      el.scrollBy({ left: dir * step(), behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    update();
    const el = trackRef.current;
    el?.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => {
      if (Date.now() - lastManual.current > 8000) go(1);
    }, 6000);
    return () => window.clearInterval(t);
  }, [paused, go]);

  const arrow =
    "w-11 h-11 rounded-full border border-[#D9C49A] bg-[#FFFDF8] text-[#7A1F2B] flex items-center justify-center hover:border-[#7A1F2B] hover:bg-white transition-colors disabled:opacity-35 disabled:cursor-default";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
    >
      <div
        ref={trackRef}
        className="flex gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 -mx-5 px-5 sm:-mx-[clamp(20px,5vw,48px)] sm:px-[clamp(20px,5vw,48px)] md:mx-0 md:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>*]:shrink-0 [&>*]:snap-start [&>*]:w-[86%] sm:[&>*]:w-[60%] md:[&>*]:w-[calc((100%-24px)/2)] lg:[&>*]:w-[calc((100%-48px)/3)]"
      >
        {children}
      </div>
      <div className="mt-7 flex items-center justify-center gap-3">
        <button type="button" className={arrow} onClick={() => {
            lastManual.current = Date.now();
            go(-1);
          }} disabled={atStart} aria-label="Previous reviews">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <button type="button" className={arrow} onClick={() => {
            lastManual.current = Date.now();
            go(1);
          }} disabled={atEnd && atStart} aria-label="Next reviews">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
