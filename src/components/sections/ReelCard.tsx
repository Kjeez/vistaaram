"use client";

import { useEffect, useRef } from "react";

export interface Reel {
  /** Instagram reel shortcode, used for the "Watch on Instagram" link and the cover fallback. */
  id: string;
  /** Self-hosted MP4 (9:16). When set, tapping the card plays it in the popup. */
  video?: string;
  /** Small silent version that loops on the card while it is on screen. */
  preview?: string;
  /** Still frame shown on the card. */
  poster?: string;
}

// Height (px) of the Instagram embed's own header, cropped off above the cover.
const EMBED_HEADER = 56;
// The embed squeezes the 9:16 cover into a 4:5 box, which makes its text look stretched.
// Scaling it back by this factor restores the real proportions and exactly fills the 9:16 card.
const EMBED_UNSQUEEZE = 16 / 9 / (5 / 4);

function PlayIcon() {
  return (
    <span className="w-16 h-16 rounded-full bg-[#7A1F2B] border-2 border-white/85 flex items-center justify-center shadow-xl transition-transform group-hover:scale-110">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="white" className="ml-1" aria-hidden="true">
        <path d="M6 4l14 8-14 8V4z" />
      </svg>
    </span>
  );
}

/** Silent looping preview. Loads and plays only while on screen; stays on the cover for reduced motion. */
function LoopingPreview({ src, poster }: { src: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        // play() rejects when the browser blocks autoplay (e.g. low power mode); the cover stays up.
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.25 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      playsInline
      muted
      loop
      preload={poster ? "none" : "metadata"}
      tabIndex={-1}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full object-cover"
    />
  );
}

/** A 9:16 reel card. With a video file it opens the popup player; without one it opens the reel on Instagram. */
export default function ReelCard({ reel, index, onOpen }: { reel: Reel; index: number; onOpen: () => void }) {
  const label = `Vistaaram story ${index + 1}`;
  const instagramUrl = `https://www.instagram.com/reel/${reel.id}/`;

  return (
    <figure className="snap-center shrink-0 w-[230px] sm:w-[250px] md:w-[270px] flex flex-col">
      <div className="relative aspect-[9/16] rounded-[22px] overflow-hidden bg-[#2A1B18] shadow-[0_14px_36px_rgba(60,25,20,0.2)] ring-1 ring-[#C9A24B]/40">
        {reel.video ? (
          <>
            <LoopingPreview src={reel.preview ?? reel.video} poster={reel.poster} />
            {/* The whole tile is the button; the silent preview already shows it is a video. */}
            <button
              type="button"
              onClick={onOpen}
              aria-label={`Play ${label}`}
              className="absolute inset-0 cursor-pointer rounded-[22px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#C9A24B]"
            />
          </>
        ) : (
          // TODO(content): add the reel's MP4 (see REELS in StoriesCarousel) so it plays in the popup.
          <>
            <iframe
              src={`https://www.instagram.com/reel/${reel.id}/embed`}
              title={label}
              loading="lazy"
              scrolling="no"
              tabIndex={-1}
              className="absolute border-0 left-[-1%] w-[102%] max-w-none h-[900px] origin-top pointer-events-none"
              style={{ top: -EMBED_HEADER * EMBED_UNSQUEEZE, transform: `scaleY(${EMBED_UNSQUEEZE})` }}
            />
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Watch ${label} on Instagram`}
              className="group absolute inset-0 flex items-center justify-center"
            >
              {/* Solid tile: covers the embed's own play icon and label, which get stretched. */}
              <span className="w-[160px] h-[176px] rounded-[20px] bg-[#2A1B18] flex flex-col items-center justify-center gap-4">
                <PlayIcon />
                <span className="text-white text-[13px] font-medium">Watch on Instagram</span>
              </span>
            </a>
          </>
        )}
      </div>
      <figcaption className="mt-3 text-center">
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[13px] font-medium text-[#7A1F2B] border-b border-[#C6A15B] pb-0.5 hover:text-[#561520]"
        >
          Watch on Instagram ↗
        </a>
      </figcaption>
    </figure>
  );
}
