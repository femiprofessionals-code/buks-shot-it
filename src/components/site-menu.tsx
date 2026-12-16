"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { serviceNav, site } from "@/content/site";

const workLinks = [{ href: "/portfolio", label: "Portfolio" }];
const serviceLinks = serviceNav.filter((s) => s.href !== "/pricing");
const moreLinks = [
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const trigger = "group flex h-10 items-center gap-2.5 text-[12px] font-medium uppercase tracking-[0.22em] text-ink";
/** Vertical "MENU" set along the right edge, over photographs (home page). */
const railTrigger =
  "flex items-center justify-center px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-white hover:opacity-80 sm:px-2 sm:py-4 sm:text-[12px] sm:tracking-[0.32em] sm:[writing-mode:vertical-rl]";
const icon = (
  <span aria-hidden="true" className="flex w-5 flex-col gap-[5px]">
    <span className="h-px w-full bg-current transition-transform duration-300 group-hover:translate-x-0.5" />
    <span className="h-px w-3/4 bg-current transition-[width] duration-300 group-hover:w-full" />
  </span>
);

/**
 * The only navigation: a "Menu" button that opens a full-screen overlay (all screen sizes).
 * Suspense lets pages with request-time addresses prerender; the plain link shows until then.
 */
export function SiteMenu({ variant = "bar" }: { variant?: "bar" | "rail" }) {
  return (
    <Suspense
      fallback={
        variant === "rail" ? (
          <Link href="/portfolio" aria-label="Menu" className={`${railTrigger} no-underline`}>Menu</Link>
        ) : (
          <Link href="/portfolio" aria-label="Menu" className={`${trigger} no-underline`}>
            <span className="hidden sm:inline">Menu</span>
            {icon}
          </Link>
        )
      }
    >
      <SiteMenuInner variant={variant} />
    </Suspense>
  );
}

function SiteMenuInner({ variant }: { variant: "bar" | "rail" }) {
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

  const link = (href: string, label: string) => {
    const current = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
    return (
      <li key={href}>
        <Link
          href={href}
          aria-current={current ? "page" : undefined}
          className={`menu-item block py-0.5 font-display text-[clamp(2rem,4.4vw,3.5rem)] leading-[1.12] no-underline transition-colors hover:text-gild ${current ? "text-gild italic" : "text-ink"}`}
        >
          {label}
        </Link>
      </li>
    );
  };

  return (
    <>
      <button ref={openRef} type="button" className={variant === "rail" ? railTrigger : trigger} aria-label="Open menu" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(true)}>
        {variant === "rail" ? (
          <span aria-hidden="true">Menu</span>
        ) : (
          <>
            <span className="hidden sm:inline" aria-hidden="true">Menu</span>
            {icon}
          </>
        )}
      </button>
      {open
        ? createPortal(
            <div id="site-menu" role="dialog" aria-modal="true" aria-label="Menu" className="site-menu fixed inset-0 z-50 flex flex-col overflow-y-auto bg-page text-ink">
              <div className="wrap flex h-16 shrink-0 items-center justify-between">
                <Image src="/brand/buks-wordmark-primary.svg" alt="Buks shot it." width={504} height={77} unoptimized className="h-5 w-auto" />
                <button ref={closeRef} type="button" className={trigger} aria-label="Close menu" onClick={() => setOpen(false)}>
                  <span className="hidden sm:inline" aria-hidden="true">Close</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path d="M5 5l14 14M19 5L5 19" />
                  </svg>
                </button>
              </div>
              <nav aria-label="Main" className="wrap grid flex-1 content-center gap-10 py-10 md:grid-cols-3 md:gap-12">
                <div className="flex flex-col gap-3">
                  <p className="label">The work</p>
                  <ul>{workLinks.map((l) => link(l.href, l.label))}</ul>
                </div>
                <div className="flex flex-col gap-3">
                  <p className="label">Services</p>
                  <ul>{serviceLinks.map((l) => link(l.href, l.label))}</ul>
                </div>
                <div className="flex flex-col gap-3">
                  <p className="label">Studio</p>
                  <ul>{moreLinks.map((l) => link(l.href, l.label))}</ul>
                </div>
              </nav>
              <div className="wrap flex shrink-0 flex-col gap-5 border-t border-line pb-8 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-3">
                  <Link href="/book" className="inline-flex h-12 items-center rounded-[2px] bg-accent px-7 text-[12px] font-medium uppercase tracking-[0.18em] text-on-accent no-underline hover:bg-accent-hover">
                    Check your date
                  </Link>
                  <Link href="/gallery" className="inline-flex h-12 items-center rounded-[2px] border border-accent px-6 text-[12px] font-medium uppercase tracking-[0.18em] text-accent no-underline hover:bg-accent hover:text-on-accent">
                    Client gallery
                  </Link>
                </div>
                <p className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
                  <a href={site.instagramUrl} rel="noopener noreferrer" target="_blank" className="text-muted hover:text-ink">@{site.instagram}</a>
                  <span>{site.email}</span>
                </p>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
