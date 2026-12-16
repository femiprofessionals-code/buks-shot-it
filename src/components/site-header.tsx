import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "./ui";
import { SiteMenu } from "./site-menu";

/** Minimal bar: the wordmark, one booking button and the menu. Everything else lives in the menu. */
export function SiteHeader() {
  return (
    <header className="site-header sticky top-0 z-40 bg-page/90 backdrop-blur-md" style={{ viewTransitionName: "site-header" }}>
      <div className="flex h-14 items-center justify-between gap-4 px-4 sm:h-16 sm:px-6 lg:px-8">
        <Link href="/" aria-label="Buks Shot It, home" className="shrink-0">
          <Image src="/brand/buks-wordmark-primary.svg" alt="Buks shot it." width={504} height={77} priority unoptimized className="h-[18px] w-auto sm:h-5" />
        </Link>
        <div className="flex items-center gap-5 sm:gap-8">
          <ButtonLink href="/book" className="h-8! px-3.5! text-[10px] sm:h-9! sm:px-5! sm:text-[11px]">Book</ButtonLink>
          <SiteMenu />
        </div>
      </div>
    </header>
  );
}
