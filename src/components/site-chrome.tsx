import Image from "next/image";
import Link from "next/link";
import { SiteMenu, edgeWord } from "./site-menu";

/**
 * Every public page, Bottega53-style: no menu bar. The wordmark sits at the top-left of the page
 * and scrolls away with it (white over dark openings, dark on stone; see .chrome-on-dark in
 * globals.css). "MENU" (top) and "BOOK" (bottom) run down the right edge as large bare words.
 * Their layer uses mix-blend-mode: difference, so the words invert against whatever is behind them.
 */
export function SiteChrome() {
  return (
    // No view-transition-name here: it would make this a stacking layer painted under the photographs.
    <header className="site-chrome">
      <Link href="/" aria-label="Buks Shot It, home" className="absolute left-4 top-4 z-40 sm:left-[30px] sm:top-6">
        <Image src="/brand/buks-wordmark-primary.svg" alt="Buks shot it." width={504} height={77} priority unoptimized className="chrome-logo-dark h-5 w-auto sm:h-7" />
        <Image src="/brand/buks-wordmark-reverse.svg" alt="" width={504} height={77} priority unoptimized className="chrome-logo-light h-5 w-auto drop-shadow-[0_1px_8px_rgb(0_0_0/0.5)] sm:h-7" />
      </Link>
      {/* The blend has to sit on the fixed layers themselves, not on the words inside them. */}
      <div className="edge-word fixed right-3 top-4 z-40 sm:right-[26px] sm:top-[30px]">
        <SiteMenu />
      </div>
      <div className="edge-word fixed bottom-5 right-3 z-40 sm:bottom-[30px] sm:right-[26px]">
        <Link href="/book" className={edgeWord}>Book</Link>
      </div>
    </header>
  );
}
