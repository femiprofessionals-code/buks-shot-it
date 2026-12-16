"use client";

import Image, { type StaticImageData } from "next/image";
import { useCallback, useRef, useState } from "react";
import { PhotoViewer } from "./photo-viewer";

export type GridPhoto =
  | { kind?: "static"; id: string; src: StaticImageData; alt: string; label: string; featured?: boolean; story?: StoryLink }
  | { kind: "remote"; id: string; src: string; srcSet: string; largest: string; width: number; height: number; blur: string | null; alt: string; label: string; featured?: boolean; story?: StoryLink };

/** The story a photograph belongs to (shown on hover and in the viewer). */
export type StoryLink = { href: string; title: string; place: string | null };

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
export function PhotoGrid({ photos, layout = "story" }: { photos: GridPhoto[]; layout?: "story" | "wall" | "cover" }) {
  // "cover": the home page's black wall: uniform squares, 3 across (2 on phones), captions always shown.
  const cover = layout === "cover";
  const wall = layout === "wall" || cover;
  const [index, setIndex] = useState<number | null>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const n = photos.length;

  const close = useCallback(() => {
    setIndex((i) => {
      if (i !== null) triggers.current[i]?.focus();
      return null;
    });
  }, []);
  const step = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + n) % n)), [n]);

  const plan = layout === "wall" ? planWall(photos) : { big: new Map<number, number>(), md: 3 as const, xl: 3 as const };
  const big = plan.big;

  return (
    <>
      <ul className={cover ? "wall wall-cover grid grid-cols-2 md:grid-cols-3" : wall ? `wall grid grid-cols-2 [grid-auto-flow:dense] ${MD_COLS[plan.md]} ${XL_COLS[plan.xl]}` : "grid grid-cols-1 gap-[3px] md:grid-cols-2"}>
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
                aria-label={
                  cover
                    ? // The always-visible caption must be part of the name (people using voice control say what they see).
                      `${p.story?.title ?? p.label}${p.story?.place ? `, ${p.story.place}` : ""}. View larger: ${p.alt}`
                    : `View larger: ${p.alt}`
                }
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
                {cover ? (
                  // Always-visible caption, bottom left: names in bold capitals, the place in the serif italic.
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-start gap-0.5 bg-gradient-to-t from-black/45 via-black/10 to-transparent p-3 pt-16 text-left text-[#f5f1ea] [text-shadow:0_1px_6px_rgb(0_0_0/0.45)] sm:p-4 md:p-5">
                    <span className="text-[11px] font-semibold uppercase leading-tight tracking-[0.08em] sm:text-[12px]">{p.story?.title ?? p.label}</span>
                    {p.story?.place ? <span className="font-display text-[13px] italic leading-tight sm:text-[14px]">{p.story.place}</span> : null}
                  </span>
                ) : p.story || p.label ? (
                  <span className="absolute inset-x-0 bottom-0 flex translate-y-2 items-end justify-between gap-4 bg-gradient-to-t from-black/60 to-transparent p-4 pt-14 text-left text-[#f5f1ea] opacity-0 transition-[opacity,transform] duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 md:p-5 md:pt-16">
                    {p.story ? (
                      // Story names in the serif italic, the place in small capitals.
                      <span className="flex flex-col gap-1">
                        <span className="font-display text-[clamp(1.05rem,1.6vw,1.5rem)] italic leading-tight">{p.story.title}</span>
                        <span className="text-[10px] font-medium uppercase tracking-[0.22em] opacity-85">{p.story.place ?? p.label}</span>
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium uppercase tracking-[0.22em]">{p.label}</span>
                    )}
                    <span aria-hidden="true" className="text-[11px] font-medium uppercase tracking-[0.22em]">View</span>
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>

      {index !== null ? <PhotoViewer photos={photos} index={index} onStep={step} onClose={close} /> : null}
    </>
  );
}
