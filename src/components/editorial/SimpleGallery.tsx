"use client";

import { useState } from "react";
import Image from "next/image";

/** Main photo with a row of thumbnails, for the single-price product pages. */
export default function SimpleGallery({ images, badge }: { images: { src: string; alt: string }[]; badge?: string }) {
  const [active, setActive] = useState(0);
  const main = images[active] ?? images[0];

  return (
    <div className="flex flex-col gap-3 md:sticky md:top-[150px]">
      <div className="relative aspect-square rounded-xl overflow-hidden bg-[#EFE5D3]">
        <Image src={main.src} alt={main.alt} fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
        {badge && (
          <span className="absolute top-4 left-4 bg-[#7A1F2B] text-[#FAF1E4] text-[11px] font-semibold tracking-[0.14em] uppercase px-[11px] py-1.5 rounded-[13px]">
            {badge}
          </span>
        )}
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-2.5">
          {images.map((im, i) => (
            <button
              key={im.src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1}: ${im.alt}`}
              aria-pressed={i === active}
              className={`relative aspect-square rounded-md overflow-hidden border-[1.5px] bg-[#EFE5D3] transition-opacity ${
                i === active ? "border-[#7A1F2B] opacity-100" : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <Image src={im.src} alt="" fill sizes="110px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
