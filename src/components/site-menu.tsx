"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { serviceNav, site } from "@/content/site";

/** Big words, bottom left (Bottega53-style). */
const mainLinks = [
  { href: "/portfolio", label: "Portfolio" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
];
/** Smaller words, bottom right. */
const sideLinks = [...serviceNav.filter((s) => s.href !== "/pricing"), { href: "/contact", label: "Contact" }];

/**
 * The floating edge words ("MENU", "BOOK", "CLOSE"): large bold capitals set vertically down the
 * right edge. They sit on a layer with mix-blend-mode: difference (see SiteChrome), so they show
 * light over dark photographs and dark over stone.
 */
export const edgeWord =
  "block font-sans text-[18px] font-semibold uppercase leading-none tracking-[0.02em] text-white no-underline [writing-mode:vertical-rl] transition-opacity hover:opacity-60 sm:text-[26px]";

/**
 * The only navigation: "MENU" opens a black full-screen page of large words (all screen sizes).
 * Suspense lets pages with request-time addresses prerender; the plain link shows until then.
 */
export function SiteMenu() {
  return (
    <Suspense fallback={<Link href="/portfolio" aria-label="Menu" className={edgeWord}>Menu</Link>}>
      <SiteMenuInner />
    </Suspense>
  );
}

function SiteMenuInner() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const closeRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const [lastPath, setLastPath] = useState(pathname);

  // Close the menu after navigation (adjusting state during render, per React guidance).
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const opener = openRef.current;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [open]);

  const isCurrent = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  const link = (href: string, label: string, size: "huge" | "mid") => {
    const current = isCurrent(href);
    return (
      <li key={href}>
        <Link
          href={href}
          aria-current={current ? "page" : undefined}
          className={`menu-item block font-sans font-semibold uppercase no-underline transition-colors hover:text-white/55 ${
            size === "huge"
              ? "text-[clamp(3.1rem,8.6vw,7.5rem)] leading-[0.86] tracking-[-0.035em]"
              : "text-[clamp(1.35rem,2.2vw,2rem)] leading-[1.08] tracking-[-0.02em]"
          } ${current ? "text-white/55" : "text-white"}`}
        >
          {label}
        </Link>
      </li>
    );
  };

  return (
    <>
      <button ref={openRef} type="button" className={edgeWord} aria-label="Open menu" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(true)}>
        <span aria-hidden="true">Menu</span>
      </button>
      {open
        ? createPortal(
            <div id="site-menu" role="dialog" aria-modal="true" aria-label="Menu" className="site-menu fixed inset-0 z-50 overflow-y-auto bg-black text-white">
              <div className="flex min-h-full flex-col px-4 pb-5 pt-4 sm:px-[30px] sm:pb-6 sm:pt-5">
                <div className="flex items-start justify-between">
                  <Image src="/brand/buks-wordmark-reverse.svg" alt="Buks shot it." width={504} height={77} unoptimized className="h-5 w-auto sm:h-6" />
                  {/* Same place as "MENU", so the word simply changes. */}
                  <button ref={closeRef} type="button" className={`${edgeWord} -mr-0.5 -mt-1 sm:-mr-1.5 sm:mt-0`} aria-label="Close menu" onClick={() => setOpen(false)}>
                    <span aria-hidden="true">Close</span>
                  </button>
                </div>

                <nav aria-label="Main" className="flex flex-1 flex-col justify-between gap-14 pr-8 pt-10 sm:pr-14 sm:pt-6">
                  {/* Top right on larger screens (top left on phones): booking first, then the ways to reach Buks. */}
                  <div className="flex flex-col gap-4 sm:items-end sm:text-right">
                    <ul>{link("/book", "Book", "huge")}</ul>
                    <ul className="flex flex-wrap gap-x-6 gap-y-1 text-[15px] font-semibold uppercase tracking-[-0.01em] sm:text-[20px]">
                      <li><a href={site.instagramUrl} rel="noopener noreferrer" target="_blank" className="text-white no-underline hover:text-white/55">Instagram</a></li>
                      <li><a href={`mailto:${site.email}`} className="text-white no-underline hover:text-white/55">Email</a></li>
                      <li><Link href="/gallery" className="text-white no-underline hover:text-white/55">Client gallery</Link></li>
                    </ul>
                  </div>

                  <div className="flex flex-col gap-12 sm:flex-row sm:items-end sm:justify-between">
                    <ul className="flex flex-col items-end sm:items-start">{mainLinks.map((l) => link(l.href, l.label, "huge"))}</ul>
                    <ul className="flex flex-col sm:items-end sm:text-right">{sideLinks.map((l) => link(l.href, l.label, "mid"))}</ul>
                  </div>
                </nav>

                <p className="mt-8 flex flex-wrap gap-x-5 gap-y-1 text-[11px] font-medium uppercase tracking-[0.02em] text-white/60">
                  <Link href="/booking-terms" className="text-white/60 no-underline hover:text-white">Booking terms</Link>
                  <Link href="/privacy" className="text-white/60 no-underline hover:text-white">Privacy</Link>
                  <span>© Buks Shot It</span>
                </p>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
