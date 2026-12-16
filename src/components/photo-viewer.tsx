"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { GridPhoto } from "./photo-grid";

/**
 * Full-screen photograph viewer: dark frame, keyboard (arrows, Escape), swipe, focus kept inside.
 * Shared by the photo wall and the story pages. When the photograph belongs to a story, it offers
 * a link to the full story.
 */
export function PhotoViewer({
  photos,
  index,
  onStep,
  onClose,
}: {
  photos: GridPhoto[];
  index: number;
  onStep: (d: number) => void;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);
  const step = onStep;
  const close = onClose;
  const n = photos.length;
  const current = photos[index];

  useEffect(() => {
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [close, step]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photograph viewer"
      className="scheme-dark fixed inset-0 z-50 flex flex-col bg-page text-ink"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
      }}
    >
      <div className="relative min-h-0 flex-1 p-4 md:p-8">
        <div className="relative h-full w-full">
          {current.kind === "remote" ? (
            // eslint-disable-next-line @next/next/no-img-element -- pre-generated sizes
            <img
              src={current.largest}
              alt={current.alt}
              className="absolute inset-0 h-full w-full object-contain"
            />
          ) : (
            <Image
              src={current.src}
              alt={current.alt}
              fill
              sizes="100vw"
              className="object-contain"
            />
          )}
        </div>
      </div>
      <div
        className="flex flex-wrap items-center justify-between gap-4 px-4 pb-6 pt-3 text-sm md:px-8"
        style={{ paddingBottom: "max(24px, env(safe-area-inset-bottom))" }}
      >
        <p>
          <span className="tnum mr-4 text-muted">
            {index + 1} / {n}
          </span>
          {current.alt}
          {current.story ? (
            <Link
              href={current.story.href}
              className="ml-4 whitespace-nowrap text-gild underline underline-offset-4 hover:text-ink"
            >
              View the full story →
            </Link>
          ) : null}
        </p>
        <div className="flex gap-2">
          {["Previous", "Next"].map((label) => (
            <button
              key={label}
              type="button"
              onClick={() => step(label === "Next" ? 1 : -1)}
              className="h-11 rounded-[2px] border border-line-strong px-4 text-[11px] uppercase tracking-[0.18em] hover:border-ink"
            >
              {label}
            </button>
          ))}
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            className="h-11 rounded-[2px] border border-line-strong px-4 text-[11px] uppercase tracking-[0.18em] hover:border-ink"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
