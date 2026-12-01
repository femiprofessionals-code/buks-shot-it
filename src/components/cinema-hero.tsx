"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

export type Slide = { src: StaticImageData; alt: string; label: string; position?: string };

const SCENE_MS = 7000;
const MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeMotion(cb: () => void) {
  const m = window.matchMedia(MOTION_QUERY);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
function subscribeVisibility(cb: () => void) {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
}

/**
 * The home page's opening sequence: letterbox bars open like a cinema screen, then photographs
 * dissolve into one another while drifting slowly. A scene counter and progress line run
 * along the bottom, with a pause button (moving content longer than 5 seconds must be pausable).
 * It doesn't autoplay when reduced motion is requested, and it rests while the tab is hidden.
 */
export function CinemaHero({ slides, children }: { slides: Slide[]; children: ReactNode }) {
  const [index, setIndex] = useState(0);
  // "auto" plays unless reduced motion is requested; the button sets an explicit choice.
  const [choice, setChoice] = useState<"auto" | "play" | "pause">("auto");
  const reduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(MOTION_QUERY).matches, () => false);
  const visible = useSyncExternalStore(subscribeVisibility, () => document.visibilityState === "visible", () => true);
  const playing = choice === "play" || (choice === "auto" && !reduced);

  useEffect(() => {
    if (!playing || !visible || slides.length < 2) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % slides.length), SCENE_MS);
    return () => window.clearTimeout(t);
  }, [index, playing, visible, slides.length]);

  const current = slides[index];
  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured photographs"
      className="scheme-dark film-grain vignette relative isolate flex h-[calc(100svh-72px)] max-h-[1100px] min-h-[540px] items-end overflow-hidden lg:h-[calc(100svh-80px)]"
    >
      <div className="hero-parallax absolute inset-0 -z-20 overflow-hidden bg-[#0e0d0c]">
        {slides.map((s, k) => (
          <div key={s.src.src} className={`cinema-slide ${k === index ? "is-active" : ""} ${k % 2 ? "drift-b" : "drift-a"}`} aria-hidden={k !== index}>
            <Image
              src={s.src}
              alt={k === index ? s.alt : ""}
              fill
              priority={k === 0}
              placeholder="blur"
              quality={85}
              sizes="100vw"
              className="object-cover"
              style={{ objectPosition: s.position ?? "50% 50%" }}
            />
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(14_13_12/0.92)_0%,rgb(14_13_12/0.5)_30%,rgb(14_13_12/0)_62%)]" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-[#0e0d0c]/60 via-transparent to-transparent md:block" />

      {/* The screen opening: two bars part on load. */}
      <div aria-hidden="true" className="letterbox letterbox-top" />
      <div aria-hidden="true" className="letterbox letterbox-bottom" />

      {children}

      <div className="absolute inset-x-0 bottom-0 z-10">
        <div className="wrap flex items-center gap-4 pb-5 text-[11px] uppercase tracking-[0.24em] text-fg-soft md:pb-7">
          <span className="tnum" aria-live="off">
            {String(index + 1).padStart(2, "0")} <span className="text-muted">/ {String(slides.length).padStart(2, "0")}</span>
          </span>
          <span className="hidden sm:inline">{current.label}</span>
          <span aria-hidden="true" className="relative h-px flex-1 overflow-hidden bg-[#f5f1ea]/20">
            <span key={`${index}-${playing && visible}`} className={`absolute inset-y-0 left-0 w-full origin-left bg-gild ${playing && visible ? "scene-progress" : "scale-x-0"}`} />
          </span>
          <button
            type="button"
            onClick={() => setChoice(playing ? "pause" : "play")}
            aria-label={playing ? "Pause slideshow" : "Play slideshow"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#f5f1ea]/40 text-[#f5f1ea] hover:border-[#f5f1ea]"
          >
            {playing ? (
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 2h2v8H3zM7 2h2v8H7z" fill="currentColor" /></svg>
            ) : (
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5l7 4.5-7 4.5z" fill="currentColor" /></svg>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
