import Image from "next/image";
import Link from "next/link";
import { SiteMenu } from "./site-menu";

/**
 * Home page only: no menu bar. The wordmark floats over the photographs, "MENU" runs down the
 * right edge, and a vertical "BOOK" tab sits at the bottom right. (The usual bar is hidden on
 * the home page by a rule in globals.css that looks for .home-chrome.)
 */
export function HomeChrome() {
  return (
    // No view-transition-name here: it would make this a stacking layer painted under the photographs.
    <div className="home-chrome">
      <Link href="/" aria-label="Buks Shot It, home" className="fixed left-4 top-4 z-40 sm:left-6 sm:top-5">
        <Image
          src="/brand/buks-wordmark-reverse.svg"
          alt="Buks shot it."
          width={504}
          height={77}
          priority
          unoptimized
          className="h-5 w-auto drop-shadow-[0_1px_8px_rgb(0_0_0/0.5)] sm:h-6"
        />
      </Link>
      {/* A translucent dark tab keeps "MENU" readable over any photograph, light or dark. */}
      <div className="fixed right-1.5 top-3 z-40 rounded-[2px] bg-black/55 backdrop-blur-sm sm:right-2.5 sm:top-4">
        <SiteMenu variant="rail" />
      </div>
      <Link
        href="/book"
        className="fixed bottom-6 right-1.5 z-40 rounded-[2px] bg-accent px-2 py-4 text-[12px] font-semibold uppercase tracking-[0.32em] text-on-accent no-underline [writing-mode:vertical-rl] hover:bg-accent-hover sm:right-2.5"
      >
        Book
      </Link>
    </div>
  );
}
