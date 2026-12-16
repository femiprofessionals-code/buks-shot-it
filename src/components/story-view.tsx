"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Credit } from "@/lib/portfolio-types";
import type { GridPhoto } from "./photo-grid";
import { PhotoViewer } from "./photo-viewer";

export type Story = {
  title: string;
  categoryLabel: string;
  categoryHref: string;
  venue: string | null;
  location: string | null;
  description: string | null;
  credits: Credit[];
  photos: GridPhoto[];
  next: { href: string; title: string; place: string | null } | null;
  bookHref: string;
};

const pad = (i: number) => String(i + 1).padStart(2, "0");
const HORIZONTAL = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";

/**
 * A story page: the names in the serif italic, then the photographs as a numbered reel.
 * On larger screens the reel glides sideways as the page scrolls down (browsers that support
 * scroll-driven animation); on phones, with reduced motion, or elsewhere it is a simple
 * numbered column. Credits open in a panel and are also listed at the end.
 */
export function StoryView({ story }: { story: Story }) {
  const outer = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const creditsButton = useRef<HTMLButtonElement>(null);
  const creditsClose = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const n = story.photos.length;
  const place = [story.venue, story.location].filter(Boolean).join(", ");

  // The sideways reel needs the page to be as tall as the reel is wide.
  useEffect(() => {
    const o = outer.current;
    const t = track.current;
    if (!o || !t) return;
    const mq = window.matchMedia(HORIZONTAL);
    const supported = CSS.supports("animation-timeline: view()");
    const size = () => {
      if (mq.matches && supported) o.style.setProperty("--reel-h", `${t.scrollWidth - window.innerWidth + window.innerHeight}px`);
      else o.style.removeProperty("--reel-h");
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(t);
    mq.addEventListener("change", size);
    window.addEventListener("resize", size);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", size);
      window.removeEventListener("resize", size);
    };
  }, []);

  useEffect(() => {
    if (!creditsOpen) return;
    const opener = creditsButton.current;
    creditsClose.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCreditsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [creditsOpen]);

  /**
   * Keyboard users: when something inside the reel gets focus, scroll the page to the point where
   * that frame sits in the middle of the screen (the reel moves 1px sideways per 1px of scroll).
   */
  const bringIntoView = useCallback((e: React.FocusEvent<HTMLOListElement>) => {
    const o = outer.current;
    const t = track.current;
    const item = (e.target as HTMLElement).closest("li");
    if (!o || !t || !item || !o.style.getPropertyValue("--reel-h")) return;
    // Already fully on screen (e.g. a mouse click on Credits): leave the page where it is.
    const r = item.getBoundingClientRect();
    if (r.left >= 0 && r.right <= window.innerWidth && r.top >= 0 && r.bottom <= window.innerHeight) return;
    const top = o.getBoundingClientRect().top + window.scrollY;
    const travel = t.scrollWidth - window.innerWidth;
    const want = Math.min(Math.max(item.offsetLeft + item.offsetWidth / 2 - window.innerWidth / 2, 0), travel);
    window.scrollTo({ top: top + want, behavior: "instant" as ScrollBehavior });
  }, []);

  const close = useCallback(() => {
    setIndex((i) => {
      if (i !== null) triggers.current[i]?.focus();
      return null;
    });
  }, []);
  const step = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + n) % n)), [n]);

  return (
    <article aria-labelledby="story-title">
      <div ref={outer} className="story-reel">
        <div className="story-sticky">
          <ol ref={track} className="story-track" onFocus={bringIntoView}>
            <li className="story-intro">
              <p className="label-rule">
                <Link href={story.categoryHref} className="text-muted no-underline hover:text-ink">{story.categoryLabel}</Link>
              </p>
              <h1 id="story-title" className="font-display text-[clamp(3rem,6vw,5.5rem)] italic leading-[0.98]">{story.title}</h1>
              {place ? <p className="text-[12px] font-medium uppercase tracking-[0.22em] text-fg-soft">{place}</p> : null}
              {story.description ? <p className="max-w-[40ch] text-[17px] leading-relaxed text-fg-soft">{story.description}</p> : null}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2 text-[11px] font-medium uppercase tracking-[0.22em]">
                <span className="tnum text-muted">{n} photographs</span>
                {story.credits.length ? (
                  <button ref={creditsButton} type="button" onClick={() => setCreditsOpen(true)} className="border-b border-ink pb-0.5 uppercase tracking-[0.22em] text-ink hover:border-gild hover:text-gild">
                    Credits
                  </button>
                ) : null}
              </div>
              <p aria-hidden="true" className="story-hint hidden text-[11px] uppercase tracking-[0.22em] text-muted">Scroll to see the story →</p>
            </li>
            {story.photos.map((p, i) => {
              const w = p.kind === "remote" ? p.width : p.src.width;
              const h = p.kind === "remote" ? p.height : p.src.height;
              return (
                <li key={p.id} className="story-frame">
                  <button
                    ref={(el) => {
                      triggers.current[i] = el;
                    }}
                    type="button"
                    onClick={() => setIndex(i)}
                    className="group relative block w-full cursor-zoom-in overflow-hidden bg-card"
                    style={{ aspectRatio: w / h }}
                    aria-label={`Photograph ${i + 1} of ${n}, view larger: ${p.alt}`}
                  >
                    {p.kind === "remote" ? (
                      // eslint-disable-next-line @next/next/no-img-element -- sizes are pre-generated at upload
                      <img src={p.src} srcSet={p.srcSet} sizes="(max-width: 768px) 100vw, 70vw" width={p.width} height={p.height} alt={p.alt} loading={i < 2 ? "eager" : "lazy"} decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.02]" />
                    ) : (
                      <Image src={p.src} alt={p.alt} fill placeholder="blur" priority={i < 2} sizes="(max-width: 768px) 100vw, 70vw" className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.02]" />
                    )}
                  </button>
                  <span aria-hidden="true" className="tnum mt-2 block text-[11px] font-medium tracking-[0.22em] text-muted">{pad(i)}</span>
                </li>
              );
            })}
            <li className="story-end">
              {story.next ? (
                <Link href={story.next.href} className="group flex flex-col gap-2 text-ink no-underline">
                  <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted">Next story</span>
                  <span className="font-display text-[clamp(2.25rem,4vw,3.5rem)] italic leading-tight group-hover:text-gild">
                    {story.next.title} <span aria-hidden="true" className="not-italic">→</span>
                  </span>
                  {story.next.place ? <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-fg-soft">{story.next.place}</span> : null}
                </Link>
              ) : null}
              <Link href={story.bookHref} className="inline-flex h-12 items-center justify-center self-start rounded-[2px] bg-accent px-7 text-[12px] font-medium uppercase tracking-[0.18em] text-on-accent no-underline hover:bg-accent-hover">
                Book a session like this
              </Link>
              {story.credits.length ? (
                <section aria-labelledby="credits-inline" className="flex flex-col gap-3">
                  <h2 id="credits-inline" className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted">Credits</h2>
                  <CreditList credits={story.credits} />
                </section>
              ) : null}
            </li>
          </ol>
        </div>
      </div>

      {creditsOpen ? (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={() => setCreditsOpen(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="credits-title" className="story-credits flex h-full w-full max-w-md flex-col gap-8 overflow-y-auto bg-page p-8 text-ink" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 id="credits-title" className="font-display text-4xl italic">Credits</h2>
              <button ref={creditsClose} type="button" onClick={() => setCreditsOpen(false)} className="text-[11px] font-medium uppercase tracking-[0.22em]" aria-label="Close credits">
                Close
              </button>
            </div>
            <CreditList credits={story.credits} />
          </div>
        </div>
      ) : null}

      {index !== null ? <PhotoViewer photos={story.photos} index={index} onStep={step} onClose={close} /> : null}
    </article>
  );
}

function CreditList({ credits }: { credits: Credit[] }) {
  return (
    <dl className="grid grid-cols-[minmax(7rem,auto)_1fr] gap-x-6 gap-y-2.5 text-[15px]">
      {credits.map((c, i) => (
        <div key={`${c.role}-${i}`} className="contents">
          <dt className="text-[11px] font-medium uppercase leading-6 tracking-[0.2em] text-muted">{c.role}</dt>
          <dd>
            {c.link ? (
              <a href={c.link} rel="noopener noreferrer nofollow" target="_blank" className="text-ink underline decoration-line-strong underline-offset-4 hover:text-gild">
                {c.name}
              </a>
            ) : (
              c.name
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
