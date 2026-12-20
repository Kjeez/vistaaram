import Image from "next/image";
import type { ReactNode } from "react";
import { Eyebrow, containerClass } from "./ui";

/**
 * "What We Stand For": a slow, endless row of values near the bottom of the home page.
 * Logos are the ones the client shared (Dec 20), in /public/images/values/. Remove `logo` to fall
 * back to the drawn icon. Note: Make in India and the Uttarakhand emblem have official usage rules.
 */
type Value = { label: string; logo?: string; icon: ReactNode };

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const VALUES: Value[] = [
  {
    label: "Vocal for Local",
    logo: "/images/values/vocal-for-local.jpg",
    icon: (
      <svg viewBox="0 0 48 48" {...stroke}>
        <path d="M10 20h6l12-8v24l-12-8h-6z" />
        <path d="M34 18c2 1.6 3 3.6 3 6s-1 4.4-3 6M38 13c3.6 2.8 5 6.6 5 11s-1.4 8.2-5 11" />
      </svg>
    ),
  },
  {
    label: "Made in India",
    logo: "/images/values/make-in-india.jpg",
    icon: (
      <svg viewBox="0 0 48 48" {...stroke}>
        <circle cx="24" cy="24" r="9" />
        <circle cx="24" cy="24" r="1.6" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return <path key={i} d={`M${24 + 2 * Math.cos(a)} ${24 + 2 * Math.sin(a)}L${24 + 9 * Math.cos(a)} ${24 + 9 * Math.sin(a)}`} />;
        })}
        <path d="M6 14h36M6 34h36" />
      </svg>
    ),
  },
  {
    label: "Women Empowerment",
    logo: "/images/values/women-empowerment.jpg",
    icon: (
      <svg viewBox="0 0 48 48" {...stroke}>
        <circle cx="16" cy="15" r="4.5" />
        <circle cx="32" cy="15" r="4.5" />
        <path d="M8 38c0-7 3.6-12 8-12s8 5 8 12M24 38c0-7 3.6-12 8-12s8 5 8 12" />
      </svg>
    ),
  },
  {
    label: "Atmanirbhar Bharat",
    logo: "/images/values/atmanirbhar-bharat.jpg",
    icon: (
      <svg viewBox="0 0 48 48" {...stroke}>
        <path d="M24 40V22" />
        <path d="M24 26c-6 0-10-4-10-10 6 0 10 4 10 10zM24 22c0-6 4-10 10-10 0 6-4 10-10 10z" />
        <path d="M14 40h20" />
      </svg>
    ),
  },
  {
    label: "Proudly from Uttarakhand",
    logo: "/images/values/uttarakhand.jpg",
    icon: (
      <svg viewBox="0 0 48 48" {...stroke}>
        <path d="M4 38l13-20 7 10 6-8 14 18z" />
        <path d="M14 23l3-5 3 4" />
        <circle cx="36" cy="11" r="3.5" />
      </svg>
    ),
  },
  {
    label: "Traditional Craft & Heritage",
    logo: "/images/values/handmade.jpg",
    icon: (
      <svg viewBox="0 0 48 48" {...stroke}>
        <path d="M12 22h24l-3 16H15z" />
        <path d="M16 22c0-5 3.6-8 8-8s8 3 8 8" />
        <path d="M24 14c0-3 1-5 3-7" />
      </svg>
    ),
  },
];

function Badge({ value }: { value: Value }) {
  return (
    <li className="shrink-0 w-[230px] sm:w-[260px] mx-2.5 rounded-xl border border-[#E6D9C2] bg-[#FFFDF8] p-3 flex flex-col">
      {value.logo ? (
        <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-white">
          <Image src={value.logo} alt="" fill sizes="260px" className="object-contain" />
        </div>
      ) : (
        <div className="aspect-[4/3] rounded-lg bg-[#F6EEDD] text-[#7A1F2B] flex items-center justify-center">
          <span className="w-14 h-14 block" aria-hidden="true">{value.icon}</span>
        </div>
      )}
      <p className="mt-3 mb-1 px-1 text-[15px] font-semibold text-[#2A1B18] leading-snug">{value.label}</p>
    </li>
  );
}

export default function WhatWeStandFor() {
  return (
    <section className="bg-[#FAF6EE] border-t border-[#EFE5D3] py-[clamp(56px,7vw,88px)] overflow-hidden" aria-labelledby="stand-for-title">
      <div className={`${containerClass} text-center`}>
        <Eyebrow>Our values</Eyebrow>
        <h2 id="stand-for-title" className="font-display font-medium text-[clamp(30px,3.6vw,44px)] text-[#7A1F2B] mt-3">
          What We Stand For
        </h2>
      </div>

      {/* Screen readers get the list once; the duplicate only makes the scroll seamless. */}
      <ul className="sr-only">
        {VALUES.map((v) => (
          <li key={v.label}>{v.label}</li>
        ))}
      </ul>
      <div
        className="group mt-10 relative [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
        aria-hidden="true"
      >
        <ul className="flex w-max animate-[ticker_36s_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {[...VALUES, ...VALUES].map((v, i) => (
            <Badge key={`${v.label}-${i}`} value={v} />
          ))}
        </ul>
      </div>
    </section>
  );
}
