"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Image from "next/image";
import { heroSlides } from "@/data/content";
import Link from "next/link";

/* =========================================================
   ICONS
========================================================= */

/** One of the short lines under the buttons. The star rating stands out as a gold badge. */
function TrustText({ text }: { text: string }) {
  const [, stars, rest] = text.match(/^(\d)★ (.+)$/) ?? [];
  if (!stars) return <span>{text}</span>;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A24B] bg-[#C9A24B]/20 px-2.5 py-1 font-bold text-[#7A1F2B]">
      {stars}
      <span className="text-[1.25em] leading-none text-[#B48635]">★</span>
      {rest}
    </span>
  );
}

function PauseIcon({ paused }: { paused: boolean }) {
  if (paused) {
    return (
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M8 5v14l11-7z" />
      </svg>
    );
  }

  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <rect x="6" y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </svg>
  );
}

function ArrowIcon({
  direction,
}: {
  direction: "left" | "right";
}) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {direction === "left" ? (
        <polyline points="15 18 9 12 15 6" />
      ) : (
        <polyline points="9 6 15 12 9 18" />
      )}
    </svg>
  );
}

/* =========================================================
   ARROW BUTTON
========================================================= */

function ArrowButton({
  direction,
  onClick,
}: {
  direction: "left" | "right";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={
        direction === "left"
          ? "Previous slide"
          : "Next slide"
      }
      className="
        group
        w-10
        h-10
        lg:w-[58px]
        lg:h-[58px]
        rounded-full
        bg-[#FAF6EE]
        border
        border-[#E6DED2]
        shadow-[0_4px_18px_rgba(60,35,20,0.10)]
        flex
        items-center
        justify-center
        text-[#6E2028]
        transition-all
        duration-300
        hover:bg-white
        hover:shadow-[0_8px_24px_rgba(60,35,20,0.16)]
        hover:scale-[1.03]
        cursor-pointer
      "
    >
      <span
        className="
          transition-transform
          duration-300
          group-hover:scale-110
        "
      >
        <ArrowIcon direction={direction} />
      </span>
    </button>
  );
}

/* =========================================================
   HERO SLIDER
========================================================= */

export default function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [isTransitioning, setIsTransitioning] =
    useState(false);

  const heroRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.from(".hero-image-block", {
        scale: 1.05,
        opacity: 0,
        duration: 1.5,
        ease: "power2.out",
      });

      gsap.from(".hero-content-block", {
        x: 30,
        opacity: 0,
        duration: 1,
        stagger: 0.1,
        ease: "power3.out",
        delay: 0.2,
      });
    },
    { scope: heroRef }
  );

  const total = heroSlides.length;
  const slide = heroSlides[current];

  /* =======================================================
     CHANGE SLIDE
  ======================================================= */

  const goTo = useCallback(
    (index: number) => {
      if (
        isTransitioning ||
        index === current
      ) {
        return;
      }

      setIsTransitioning(true);
      setCurrent(index);

      window.setTimeout(() => {
        setIsTransitioning(false);
      }, 700);
    },
    [current, isTransitioning]
  );

  const next = useCallback(() => {
    goTo((current + 1) % total);
  }, [current, total, goTo]);

  const prev = useCallback(() => {
    goTo(
      (current - 1 + total) % total
    );
  }, [current, total, goTo]);

  /* =======================================================
     AUTOPLAY — 5 SECONDS
  ======================================================= */

  useEffect(() => {
    if (paused || total <= 1) {
      return;
    }

    const timer = window.setInterval(() => {
      next();
    }, 5000);

    return () => {
      window.clearInterval(timer);
    };
  }, [paused, next, total]);

  /* =======================================================
     KEYBOARD
  ======================================================= */

  useEffect(() => {
    const handleKeyboard = (
      event: KeyboardEvent
    ) => {
      if (event.key === "ArrowLeft") {
        prev();
      }

      if (event.key === "ArrowRight") {
        next();
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyboard
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyboard
      );
    };
  }, [prev, next]);

  /* =======================================================
     RENDER
  ======================================================= */

  const dots = (
    <div className="flex items-center gap-[11px]">
      {heroSlides.map(
        (_, index) => (
          <button
            key={index}
            type="button"
            onClick={() =>
              goTo(index)
            }
            aria-label={`Go to slide ${index + 1
              }`}
            className={`
              rounded-full
              border
              border-[#C9A24B]
              transition-all
              duration-300
              cursor-pointer
              ${index === current
                ? "w-[13px] h-[13px] bg-[#C9A24B]"
                : "w-[9px] h-[9px] bg-transparent"
              }
            `}
          />
        )
      )}
    </div>
  );

  return (
    <section
      id="hero"
      ref={heroRef}
      className="
        relative
        w-full
        overflow-hidden
        bg-[#FAF6EE]
      "
    >

      {/* ==================================================
          MAIN HERO
      ================================================== */}

      <div
        className="
          relative
          w-full
          h-[320px]
          sm:h-[440px]
          lg:h-[640px]
          xl:h-[640px]
          overflow-hidden
        "
      >

        {/* =================================================
            LEFT — PHOTOGRAPH
        ================================================= */}

        <div
          className="
            hero-image-block
            absolute
            inset-y-0
            left-0
            w-full
            lg:w-[60%]
            overflow-hidden
            bg-black
          "
        >
          {heroSlides.map(
            (item, index) => (
              <div
                key={item.id}
                className={`
                  absolute
                  inset-0
                  transition-opacity
                  duration-700
                  ease-in-out
                  ${index === current
                    ? "opacity-100 z-[1]"
                    : "opacity-0 z-0 pointer-events-none"
                  }
                `}
              >
                <Image
                  src={item.image}
                  alt={item.headline.replace(
                    "\n",
                    " "
                  )}
                  fill
                  priority={index === 0}
                  style={{ "--phone-focus": item.phoneFocus ?? "30%" } as React.CSSProperties}
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className={`
                    object-cover
                    object-[var(--phone-focus)_center] lg:object-[30%_center]
                    ${index === current ? "motion-safe:animate-[heroDrift_9s_ease-out_forwards]" : ""}
                  `}
                />
              </div>
            )
          )}

          {/* =================================================
              VERY SUBTLE CINEMATIC VIGNETTE
          ================================================= */}

          <div
            className="
              absolute
              inset-0
              z-[2]
              pointer-events-none
              bg-gradient-to-r
              from-black/5
              via-transparent
              to-black/10
            "
          />

        </div>

        {/* ==================================================
            RIGHT — EDITORIAL CREAM PANEL
        ================================================== */}

        <div
          className="
            absolute
            inset-y-0
            right-0
            w-full
            lg:w-[40%]
            bg-[#FAF6EE]
            z-[4]
            hidden
            lg:flex
            items-center
          "
        >

          {/* Side mandala: the full mandala, centred just past the right edge so a slice shows, turning slowly. */}
          <div className="absolute inset-y-0 right-0 w-[140px] pointer-events-none select-none z-[3] overflow-hidden" aria-hidden="true">
            <div className="absolute top-1/2 right-0 w-[320px] h-[320px] translate-x-[58%] -translate-y-1/2 opacity-[0.32]">
              <Image
                src="/images/circle_design.png"
                alt=""
                fill
                priority
                sizes="320px"
                className="object-contain motion-safe:animate-[spin_90s_linear_infinite]"
              />
            </div>
          </div>

          {/* =================================================
              SUBTLE PAPER TEXTURE / LIGHT RADIAL WARMTH
          ================================================= */}

          <div
            className="
              absolute
              inset-0
              pointer-events-none
              opacity-40
            "
            style={{
              background:
                "radial-gradient(circle at 15% 30%, rgba(201,162,75,0.08), transparent 32%), radial-gradient(circle at 90% 80%, rgba(122,31,43,0.035), transparent 28%)",
            }}
          />

          {/* =================================================
              MAIN CONTENT
          ================================================= */}

          <div
            className="
              relative
              z-[10]
              w-full
              px-[42px]
              lg:px-[58px]
              xl:pl-[72px]
              lg:pr-[100px]
              pt-[10px]
              pb-[115px]
            "
          >

            {/* =================================================
                EYEBROW
            ================================================= */}

            <p
              key={`label-${current}`}
              className="
                hero-content-block
                text-[#B48635]
                uppercase
                tracking-[0.08em]
                min-[1440px]:tracking-[0.20em]
                text-balance
                text-[12px]
                min-[1440px]:text-[14px]
                font-semibold
                mb-[17px]
              "
            >
              {slide.label}
            </p>

            {/* =================================================
                HEADLINE
            ================================================= */}

            <h1
              key={`headline-${current}`}
              className="
                hero-content-block
                text-[#751E29]
                font-display
                font-semibold
                text-[42px]
                xl:text-[52px]
                min-[1440px]:text-[62px]
                leading-[0.98]
                tracking-[-0.025em]
                [word-spacing:0.12em]
                max-w-[610px]
                whitespace-pre-line
                mb-[19px]
              "
            >
              {slide.headline}
            </h1>

            {/* =================================================
                GOLD SHORT RULE
            ================================================= */}

            <div
              className="
                hero-content-block
                w-[78px]
                h-[2px]
                bg-[#C9A24B]
                mb-[22px]
              "
            />

            {/* =================================================
                DESCRIPTION
            ================================================= */}

            <p
              key={`description-${current}`}
              className="
                hero-content-block
                text-[#393331]
                font-body
                text-[16px]
                lg:text-[17px]
                leading-[1.55]
                max-w-[570px]
                mb-[27px]
              "
            >
              {slide.subheadline}
            </p>

            {/* =================================================
                CTA BUTTONS
            ================================================= */}

            <div
              key={`buttons-${current}`}
              className="
                hero-content-block
                flex
                flex-wrap
                items-center
                gap-[14px]
                mb-[30px]
              "
            >

              {/* PRIMARY */}

              <Link
                href={slide.ctaLink}
                className="
                  inline-flex
                  items-center
                  justify-center
                  gap-[10px]
                  h-[56px]
                  px-[29px]
                  rounded-full
                  bg-[#7A1F2B]
                  text-[#FAF6EE]
                  text-[12px]
                  font-semibold
                  tracking-[0.10em]
                  uppercase
                  shadow-[0_6px_18px_rgba(122,31,43,0.18)]
                  hover:bg-[#651821]
                  hover:shadow-[0_8px_22px_rgba(122,31,43,0.24)]
                  transition-all
                  duration-300
                  cursor-pointer
                "
              >
                <span>
                  {slide.cta ||
                    "SHOP NOW"}
                </span>
              </Link>

              {/* SECONDARY */}

              <a
                href={
                  slide.ctaSecondaryLink ||
                  "/story"
                }
                className="
                  inline-flex
                  items-center
                  justify-center
                  h-[56px]
                  px-[29px]
                  rounded-full
                  border
                  border-[#C9A24B]
                  text-[#8A5D20]
                  bg-transparent
                  text-[12px]
                  font-semibold
                  tracking-[0.10em]
                  uppercase
                  hover:bg-[#C9A24B]/[0.06]
                  transition-all
                  duration-300
                "
              >
                {slide.ctaSecondary ||
                  "KNOW OUR STORY"}
              </a>
            </div>

            {slide.trust && (
              <p
                key={`trust-${current}`}
                className="hero-content-block flex flex-wrap items-center gap-x-2 gap-y-2 text-[13px] font-medium text-[#514A45]"
              >
                {slide.trust.map((t, i) => (
                  <span key={t} className="flex items-center gap-2 whitespace-nowrap">
                    {i > 0 && <span className="w-px h-[16px] bg-[#A79C91]/50" aria-hidden="true" />}
                    <TrustText text={t} />
                  </span>
                ))}
              </p>
            )}

          </div>

          {/* =================================================
              MOUNTAIN ELEMENT
              EXISTING — UNCHANGED
          ================================================= */}

          <div
            className="
              absolute
              right-[20px]
              bottom-[-5px]
              w-[50%]
              max-w-[400px]
              z-[6]
              pointer-events-none
              select-none
            "
          >
            <Image
              src="/images/mountainelement-hgv.png"
              alt=""
              width={1000}
              height={260}
              priority
              className="
                w-full
                h-auto
                object-contain
                object-right-bottom
                opacity-[0.72]
              "
            />
          </div>

          {/* =================================================
              HANDWRITTEN MOUNTAIN CAPTION

              Existing code retained.
              Remove only if the text is already included
              inside mountainelement.png.
          ================================================= */}

          {/*
          <div
            className="
              absolute
              right-[38px]
              bottom-[100px]
              z-[8]
              text-[#C49343]
              font-display
              italic
              text-[17px]
              leading-[1.15]
              rotate-[-4deg]
            "
          >
            <div>Some</div>
            <div>Sacred Mountains</div>
            <div>Now in Your Home</div>

            <div className="mt-2 ml-auto w-[45px] h-[1px] bg-[#C49343]" />
          </div>
          */}
        </div>

        {/* ==================================================
            PAUSE — TOP RIGHT
        ================================================== */}

        <button
          type="button"
          onClick={() =>
            setPaused(
              (value) => !value
            )
          }
          aria-label={
            paused
              ? "Play slideshow"
              : "Pause slideshow"
          }
          className="
            absolute
            right-[35px]
            top-[25px]
            z-[30]
            hidden
            lg:flex
            items-center
            gap-[9px]
            text-[#765D4A]
            hover:text-[#7A1F2B]
            transition-colors
            duration-300
            cursor-pointer
          "
        >
          <PauseIcon
            paused={paused}
          />

          <span
            className="
              text-[11px]
              uppercase
              tracking-[0.13em]
              font-medium
            "
          >
            {paused
              ? "PLAY"
              : "PAUSE"}
          </span>
        </button>

        {/* ==================================================
            LEFT ARROW
        ================================================== */}

        <div
          className="
            absolute
            left-3
            lg:left-[21px]
            top-1/2
            -translate-y-1/2
            z-[30]
          "
        >
          <ArrowButton
            direction="left"
            onClick={prev}
          />
        </div>

        {/* ==================================================
            RIGHT ARROW
        ================================================== */}

        <div
          className="
            absolute
            right-3
            lg:right-[21px]
            top-1/2
            -translate-y-1/2
            z-[30]
          "
        >
          <ArrowButton
            direction="right"
            onClick={next}
          />
        </div>

        {/* Phones and tablets: line, dots and pause along the bottom edge of the photo */}
        <div className="lg:hidden absolute inset-x-0 bottom-0 z-[30] pt-10 pb-3 flex flex-col items-center gap-2 bg-gradient-to-t from-black/65 to-transparent">
          <div className="relative w-[140px] h-[2px] rounded-full bg-white/45 overflow-hidden">
            <div
              key={`phone-progress-${current}`}
              className={`absolute left-0 top-0 h-full bg-white ${paused ? "w-0" : "animate-hero-progress"}`}
            />
          </div>
          {dots}
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            aria-label={paused ? "Play slideshow" : "Pause slideshow"}
            className="absolute right-1 bottom-0 w-11 h-11 flex items-center justify-center text-white"
          >
            <PauseIcon paused={paused} />
          </button>
        </div>

        {/* ==================================================
            PROGRESS + DOTS
        ================================================== */}

        <div
          className="
            absolute
            z-[30]
            left-[40%]
            bottom-[48px]
            -translate-x-1/2
            hidden
            lg:flex
            flex-col
            items-center
            gap-[11px]
          "
        >

          {/* Progress */}

          <div
            className="
              relative
              w-[315px]
              h-[2px]
              bg-white/35
              overflow-hidden
            "
          >
            <div
              key={`progress-${current}`}
              className={`
                absolute
                left-0
                top-0
                h-full
                bg-[#FAF6EE]
                ${paused
                  ? "w-0"
                  : "animate-hero-progress"
                }
              `}
            />
          </div>

          {dots}
        </div>
      </div>

      {/* ====================================================
          MOBILE CONTENT
          EXISTING VERSION — UNCHANGED
      ==================================================== */}

      <div
        className="
          lg:hidden
          bg-[#FAF6EE]
          px-6
          py-12
        "
      >

        <p
          className="
            text-[#B48635]
            uppercase
            tracking-[0.18em]
            text-balance
            text-[11px]
            font-semibold
            mb-4
          "
        >
          {slide.label}
        </p>

        <h1
          className="
            text-[#751E29]
            font-display
            font-semibold
            text-[42px]
            leading-[0.98]
            tracking-[-0.02em]
            [word-spacing:0.12em]
            whitespace-pre-line
            mb-5
          "
        >
          {slide.headline}
        </h1>

        <div
          className="
            w-[60px]
            h-[2px]
            bg-[#C9A24B]
            mb-5
          "
        />

        <p
          className="
            text-[#393331]
            text-[15px]
            leading-[1.6]
            mb-7
          "
        >
          {slide.subheadline}
        </p>

        <div className="flex flex-col gap-3">

          <Link
            href={slide.ctaLink}
            className="
              w-full
              h-[54px]
              rounded-full
              bg-[#7A1F2B]
              text-[#FAF6EE]
              font-semibold
              text-[12px]
              tracking-[0.1em]
              uppercase
              flex
              items-center
              justify-center
              gap-2
            "
          >
            {slide.cta ||
              "SHOP NOW"}
          </Link>

          <a
            href={
              slide.ctaSecondaryLink ||
              "/story"
            }
            className="
              w-full
              h-[54px]
              rounded-full
              border
              border-[#C9A24B]
              text-[#7A1F2B]
              font-semibold
              text-[12px]
              tracking-[0.1em]
              uppercase
              flex
              items-center
              justify-center
            "
          >
            {slide.ctaSecondary ||
              "KNOW OUR STORY"}
          </a>
        </div>

        {slide.trust && (
          <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-[#514A45]">
            {slide.trust.map((t) => (
              <TrustText key={t} text={t} />
            ))}
          </p>
        )}

      </div>
    </section>
  );
}