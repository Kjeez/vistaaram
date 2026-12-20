"use client";

import { useEffect, useRef, useState } from "react";
import { tickerContent } from "@/data/content";

// Scroll speed in px per second, the same on every screen width.
const SPEED = 60;
// Space between the message and each ✦ (px). One value everywhere keeps the spacing even.
const GAP = 48;

/** One message + ✦. Its padding is GAP on both sides of the ✦, so repeats join seamlessly. */
function Unit() {
  return (
    <>
      {tickerContent.map((item, i) => (
        <span key={i} className="flex items-center shrink-0" style={{ gap: GAP, paddingRight: GAP }}>
          <span className="flex items-center gap-2 text-[12px] tracking-[0.08em] text-gold-ticker whitespace-nowrap">
            {item.icon && <span>{item.icon}</span>}
            <span>{item.text}</span>
          </span>
          <span className="text-gold text-[10px] leading-none" aria-hidden="true">
            ✦
          </span>
        </span>
      ))}
    </>
  );
}

/**
 * Announcement bar. The track holds two identical halves, each wide enough to cover the screen,
 * and slides left by exactly one half, so the loop never shows a gap or a jump.
 */
export default function Ticker() {
  const unitRef = useRef<HTMLDivElement>(null);
  const [repeats, setRepeats] = useState(4);
  const [unitWidth, setUnitWidth] = useState(0);

  useEffect(() => {
    const measure = () => {
      const w = unitRef.current?.offsetWidth ?? 0;
      if (!w) return;
      setUnitWidth(w);
      setRepeats(Math.max(2, Math.ceil(window.innerWidth / w) + 1));
    };
    measure();
    // Fonts can change the width after first paint.
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const half = Array.from({ length: repeats }, (_, i) => <Unit key={i} />);
  const duration = unitWidth ? (unitWidth * repeats) / SPEED : 30;

  return (
    <div
      className="relative w-full h-[40px] overflow-hidden whitespace-nowrap bg-maroon-ticker flex items-center"
      role="marquee"
      aria-label="Announcements"
    >
      {/* Hidden copy of one unit, only for measuring. */}
      <div ref={unitRef} className="absolute invisible flex" aria-hidden="true">
        <Unit />
      </div>
      <div
        className="flex w-max motion-reduce:!animate-none hover:[animation-play-state:paused]"
        style={{ animation: `ticker ${duration}s linear infinite`, willChange: "transform" }}
      >
        <div className="flex shrink-0">{half}</div>
        <div className="flex shrink-0" aria-hidden="true">
          {half}
        </div>
      </div>
    </div>
  );
}
