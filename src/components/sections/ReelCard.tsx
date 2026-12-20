"use client";

import { useEffect, useRef, useState } from "react";

export interface Reel {
  /** Instagram reel shortcode, used for the "Watch on Instagram" link and the embed fallback. */
  id: string;
  /** Self-hosted MP4 (9:16). When set, the reel plays right on the page. */
  video?: string;
  /** Still frame shown before playing. */
  poster?: string;
}

// Heights (px) of the Instagram embed's own header and footer, cropped off around the video.
const EMBED_HEADER = 56;
const EMBED_FOOTER = 300;
const EMBED_WIDTH = 1.46;
// Only one reel plays at a time: starting one pauses the rest.
const PLAY_EVENT = "vistaaram:reel-play";

function PlayIcon() {
  return (
    <span className="w-16 h-16 rounded-full bg-black/35 backdrop-blur-sm border-2 border-white/85 flex items-center justify-center shadow-xl transition-transform group-hover:scale-110">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="white" className="ml-1" aria-hidden="true">
        <path d="M6 4l14 8-14 8V4z" />
      </svg>
    </span>
  );
}

/** A 9:16 reel card. With a video file it plays inline (tap to play/pause, sound toggle); otherwise it shows the Instagram embed. */
export default function ReelCard({ reel, index }: { reel: Reel; index: number }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const onOtherPlay = (e: Event) => {
      if ((e as CustomEvent<string>).detail !== reel.id) videoRef.current?.pause();
    };
    window.addEventListener(PLAY_EVENT, onOtherPlay);
    return () => window.removeEventListener(PLAY_EVENT, onOtherPlay);
  }, [reel.id]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: reel.id }));
      v.play().catch(() => {
        // Some browsers refuse sound without a gesture they trust; retry muted.
        v.muted = true;
        setMuted(true);
        v.play().catch(() => {});
      });
    } else {
      v.pause();
    }
  };

  const label = `Vistaaram story ${index + 1}`;

  return (
    <figure className="snap-center shrink-0 w-[230px] sm:w-[250px] md:w-[270px] flex flex-col">
      <div className="relative aspect-[9/16] rounded-[22px] overflow-hidden bg-[#2A1B18] shadow-[0_14px_36px_rgba(60,25,20,0.2)] ring-1 ring-[#C9A24B]/40">
        {reel.video ? (
          <>
            <video
              ref={videoRef}
              src={reel.video}
              poster={reel.poster}
              playsInline
              loop
              preload="metadata"
              muted={muted}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              className="absolute inset-0 w-full h-full object-cover"
              aria-label={label}
            />
            <button
              type="button"
              onClick={toggle}
              aria-label={playing ? `Pause ${label}` : `Play ${label}`}
              className="group absolute inset-0 flex items-center justify-center"
            >
              {!playing && <PlayIcon />}
            </button>
            <div
              className={`pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 to-transparent transition-opacity ${playing ? "opacity-0" : "opacity-100"}`}
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? "Turn sound on" : "Turn sound off"}
              className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-black/45 backdrop-blur-sm text-white flex items-center justify-center"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                {muted ? <path d="M23 9l-6 6M17 9l6 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />}
              </svg>
            </button>
          </>
        ) : (
          // TODO(content): replace with the reel's MP4 (see REELS in StoriesCarousel) so it plays here in 9:16.
          // Until then: Instagram's embed, cropped to its video, slightly over-sized so no white edge shows.
          <iframe
            src={`https://www.instagram.com/reel/${reel.id}/embed`}
            title={label}
            loading="lazy"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            scrolling="no"
            className="absolute border-0 left-1/2 -translate-x-1/2"
            style={{
              // The embed's video is 4:5 of its width; 146% wide makes it a little taller than this 9:16 card,
              // so it fills the card edge to edge (sides are cropped instead).
              width: `${EMBED_WIDTH * 100}%`,
              top: -EMBED_HEADER,
              height: `calc(100% + ${EMBED_HEADER + EMBED_FOOTER}px)`,
            }}
          />
        )}
      </div>
      <figcaption className="mt-3 flex items-center justify-between px-1">
        <span className="font-display italic text-[15px] text-[#8A6526]">Story {String(index + 1).padStart(2, "0")}</span>
        <a
          href={`https://www.instagram.com/reel/${reel.id}/`}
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
