"use client";

import Image, { type StaticImageData } from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

export type GridPhoto =
  | { kind?: "static"; id: string; src: StaticImageData; alt: string; label: string; featured?: boolean }
  | { kind: "remote"; id: string; src: string; srcSet: string; largest: string; width: number; height: number; blur: string | null; alt: string; label: string; featured?: boolean };

/**
 * Plans the wall so every row is complete. Some photographs take a double-size square
 * (4 cells instead of 1), about one per 8, spread evenly; featured photographs take those
 * places first. Their number and the column counts (up to 4 on large screens, 3 on tablets,
 * 2 on phones) are chosen so the cells divide evenly.
 */
function planWall(photos: GridPhoto[]): { big: Map<number, number>; md: 2 | 3; xl: 2 | 3 | 4 } {
  const n = photos.length;
  const ideal = Math.max(0, Math.round(n / 8));
  const fits = (cells: number) =>
    cells % 12 === 0 ? 0 : cells % 4 === 0 && cells % 2 === 0 ? 4 : cells % 6 === 0 ? 6 : cells % 2 === 0 ? 20 : 50;
  let count = 0;
  let best = Infinity;
  for (let b = 0; b <= Math.floor(n / 4); b++) {
    const score = fits(n + 3 * b) + Math.abs(b - ideal) * 2;
    if (score < best) [best, count] = [score, b];
  }
  const cells = n + 3 * count;
  const xl = cells % 4 === 0 ? 4 : cells % 3 === 0 ? 3 : 2;
  const md = cells % 3 === 0 ? 3 : 2;
  const featured = photos.map((p, i) => (p.featured ? i : -1)).filter((i) => i >= 0);
  const evenly = Array.from({ length: count }, (_, k) => Math.round((k * n) / Math.max(count, 1)));
  const picks = [...new Set([...featured, ...evenly])].slice(0, count).sort((a, b) => a - b);
  return { big: new Map(picks.map((i, k) => [i, k])), md, xl };
}

const MD_COLS = { 2: "md:grid-cols-2", 3: "md:grid-cols-3" } as const;
const XL_COLS = { 2: "xl:grid-cols-2", 3: "xl:grid-cols-3", 4: "xl:grid-cols-4" } as const;
/** Large squares alternate sides: the right-hand ones start one double column from the end. */
const MD_RIGHT = { 2: "", 3: "md:col-start-2" } as const;
const XL_RIGHT = { 2: "", 3: "xl:col-start-2", 4: "xl:col-start-3" } as const;

/**
 * Photo grid with an accessible full-screen viewer (keyboard, swipe, focus return).
 * "wall": square photographs edge to edge, 2 across on phones and 3 on larger screens.
 * "story": a wide photograph, then two side by side.
 */
export function PhotoGrid({ photos, layout = "story" }: { photos: GridPhoto[]; layout?: "story" | "wall" }) {
  const wall = layout === "wall";
  const [index, setIndex] = useState<number | null>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);
  const n = photos.length;

  const close = useCallback(() => {
    setIndex((i) => {
      if (i !== null) triggers.current[i]?.focus();
      return null;
    });
  }, []);
  const step = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + n) % n)), [n]);

  useEffect(() => {
    if (index === null) return;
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
  }, [index, close, step]);

  const current = index === null ? null : photos[index];
  const plan = wall ? planWall(photos) : { big: new Map<number, number>(), md: 3 as const, xl: 4 as const };
  const big = plan.big;

  return (
    <>
      <ul className={wall ? `wall grid grid-cols-2 [grid-auto-flow:dense] ${MD_COLS[plan.md]} ${XL_COLS[plan.xl]}` : "grid grid-cols-1 gap-[3px] md:grid-cols-2"}>
        {photos.map((p, i) => {
          const w = p.kind === "remote" ? p.width : p.src.width;
          const h = p.kind === "remote" ? p.height : p.src.height;
          const ratio = w / h;
          // Rhythm: a wide photograph across the full width, then two side by side.
          const wide = !wall && i % 3 === 0 && ratio >= 1.2;
          const aspect = wall ? 1 : wide ? Math.max(ratio, 1.6) : Math.min(Math.max(ratio, 0.8), 1.5);
          const bigK = big.get(i);
          const sizes = wall
            ? bigK !== undefined
              ? "(max-width: 768px) 100vw, (max-width: 1280px) 67vw, 50vw"
              : "(max-width: 768px) 50vw, (max-width: 1280px) 34vw, 25vw"
            : wide
              ? "100vw"
              : "(max-width: 768px) 100vw, 50vw";
          // The first screen fades in one by one; the rest reveal as they scroll into view.
          const wallCls = wall
            ? `tile relative aspect-square ${i < 12 ? "tile-in" : "reveal-img"} ${bigK !== undefined ? `col-span-2 row-span-2 ${bigK % 2 ? `${MD_RIGHT[plan.md]} ${XL_RIGHT[plan.xl]}` : ""}` : ""}`
            : "";
          return (
            <li key={p.id} className={wall ? wallCls : `reveal-img ${wide ? "md:col-span-2" : ""}`} style={wall ? ({ "--i": i } as React.CSSProperties) : undefined}>
              <button
                ref={(el) => {
                  triggers.current[i] = el;
                }}
                type="button"
                onClick={() => setIndex(i)}
                className={`group relative block w-full cursor-zoom-in overflow-hidden bg-card ${wall ? "h-full" : ""}`}
                style={wall ? undefined : { aspectRatio: aspect }}
                aria-label={`View larger: ${p.alt}`}
              >
                {p.kind === "remote" ? (
                  // eslint-disable-next-line @next/next/no-img-element -- sizes are pre-generated at upload, so the image optimizer isn't needed
                  <img
                    src={p.src}
                    srcSet={p.srcSet}
                    sizes={sizes}
                    width={p.width}
                    height={p.height}
                    alt={p.alt}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.03]"
                    style={p.blur ? { backgroundImage: `url(${p.blur})`, backgroundSize: "cover" } : undefined}
                  />
                ) : (
                  <Image src={p.src} alt={p.alt} fill placeholder="blur" sizes={sizes} className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.03]" />
                )}
                {p.label ? (
                  <span className="absolute inset-x-0 bottom-0 flex translate-y-2 items-end justify-between bg-gradient-to-t from-black/55 to-transparent p-4 pt-12 text-[11px] font-medium uppercase tracking-[0.22em] text-[#f5f1ea] opacity-0 transition-[opacity,transform] duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 md:p-5 md:pt-14">
                    <span>{p.label}</span>
                    <span aria-hidden="true">View</span>
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>

      {current ? (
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
                <img src={current.largest} alt={current.alt} className="absolute inset-0 h-full w-full object-contain" />
              ) : (
                <Image src={current.src} alt={current.alt} fill sizes="100vw" className="object-contain" />
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 pb-6 pt-3 text-sm md:px-8" style={{ paddingBottom: "max(24px, env(safe-area-inset-bottom))" }}>
            <p>
              <span className="tnum mr-4 text-muted">{(index ?? 0) + 1} / {n}</span>
              {current.alt}
            </p>
            <div className="flex gap-2">
              {["Previous", "Next"].map((label) => (
                <button key={label} type="button" onClick={() => step(label === "Next" ? 1 : -1)} className="h-11 rounded-[2px] border border-line-strong px-4 text-[11px] uppercase tracking-[0.18em] hover:border-ink">
                  {label}
                </button>
              ))}
              <button ref={closeRef} type="button" onClick={close} className="h-11 rounded-[2px] border border-line-strong px-4 text-[11px] uppercase tracking-[0.18em] hover:border-ink">
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
