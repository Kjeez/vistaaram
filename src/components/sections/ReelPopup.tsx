"use client";

import { useEffect, useRef } from "react";
import type { Reel } from "./ReelCard";

const roundButton =
  "w-11 h-11 rounded-full bg-black/55 text-white flex items-center justify-center hover:bg-black/80 transition-colors";

function Chevron({ d }: { d: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** Full-screen player for one reel. A native <dialog>, so Escape closes it and focus returns to the card. */
export default function ReelPopup({ reel, onClose, onPrev, onNext }: { reel: Reel; onClose: () => void; onPrev?: () => void; onNext?: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previous;
      dialog?.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Vistaaram story video"
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 m-0 w-screen h-[100dvh] max-w-none max-h-none bg-transparent backdrop:bg-black/80 open:flex items-center justify-center p-4"
    >
      <div className="relative w-[min(100%,460px,calc((100dvh-2rem)*9/16))] aspect-[9/16] rounded-[20px] overflow-hidden bg-black">
        <video key={reel.id} src={reel.video} poster={reel.poster} controls autoPlay playsInline loop className="w-full h-full object-contain" />
        <button type="button" onClick={onClose} aria-label="Close video" className={`absolute top-3 right-3 ${roundButton}`}>
          <Chevron d="M6 6l12 12M18 6L6 18" />
        </button>
        {onPrev && (
          <button type="button" onClick={onPrev} aria-label="Previous video" className={`absolute left-3 top-1/2 -translate-y-1/2 ${roundButton}`}>
            <Chevron d="M15 18l-6-6 6-6" />
          </button>
        )}
        {onNext && (
          <button type="button" onClick={onNext} aria-label="Next video" className={`absolute right-3 top-1/2 -translate-y-1/2 ${roundButton}`}>
            <Chevron d="M9 18l6-6-6-6" />
          </button>
        )}
      </div>
    </dialog>
  );
}
