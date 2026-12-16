import Image from "next/image";
import Link from "next/link";
import { SiteMenu } from "./site-menu";

/**
 * Every public page: no menu bar. The wordmark sits at the top-left of the page and scrolls away
 * with it (white over dark openings, dark on stone; see .chrome-on-dark in globals.css). "MENU"
 * and "BOOK" float on the right edge: vertical tabs on larger screens, small horizontal tabs on phones.
 */
export function SiteChrome() {
  return (
    // No view-transition-name here: it would make this a stacking layer painted under the photographs.
    <header className="site-chrome">
      <Link href="/" aria-label="Buks Shot It, home" className="absolute left-4 top-4 z-40 sm:left-6 sm:top-5">
        <Image src="/brand/buks-wordmark-primary.svg" alt="Buks shot it." width={504} height={77} priority unoptimized className="chrome-logo-dark h-5 w-auto sm:h-6" />
        <Image src="/brand/buks-wordmark-reverse.svg" alt="" width={504} height={77} priority unoptimized className="chrome-logo-light h-5 w-auto drop-shadow-[0_1px_8px_rgb(0_0_0/0.5)] sm:h-6" />
      </Link>
      {/* A translucent dark tab keeps "MENU" readable over any photograph and on stone. */}
      <div className="fixed right-2 top-3 z-40 rounded-[2px] bg-black/60 backdrop-blur-sm sm:right-2.5 sm:top-4">
        <SiteMenu variant="rail" />
      </div>
      <Link
        href="/book"
        className="fixed bottom-4 right-2 z-40 rounded-[2px] bg-accent px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-on-accent no-underline shadow-[0_2px_12px_rgb(0_0_0/0.25)] hover:bg-accent-hover sm:bottom-6 sm:right-2.5 sm:px-2 sm:py-4 sm:text-[12px] sm:tracking-[0.32em] sm:[writing-mode:vertical-rl]"
      >
        Book
      </Link>
    </header>
  );
}
