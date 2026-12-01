import Image from "next/image";
import Link from "next/link";
import { mainNav, utilityNav } from "@/content/site";
import { ButtonLink } from "./ui";
import { MobileMenu } from "./mobile-menu";
import { NavLink } from "./nav-link";
import { ServicesMenu } from "./services-menu";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-page/85 backdrop-blur-md" style={{ viewTransitionName: "site-header" }}>
      <div className="wrap flex h-[72px] items-center justify-between gap-6 lg:h-20">
        <Link href="/" aria-label="Buks Shot It, home" className="shrink-0">
          <Image src="/brand/buks-wordmark-primary.svg" alt="Buks shot it." width={504} height={77} priority unoptimized className="h-5 w-auto lg:h-6" />
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-10 text-[14px] tracking-[0.04em]">
            <li><NavLink href={mainNav[0].href}>{mainNav[0].label}</NavLink></li>
            <li><ServicesMenu /></li>
            {mainNav.slice(1).map((item) => (
              <li key={item.href}><NavLink href={item.href}>{item.label}</NavLink></li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3 text-[13px] sm:gap-6">
          {utilityNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hidden h-10 items-center gap-2 rounded-full border border-accent/40 px-4 text-[13px] text-accent no-underline transition-colors hover:border-accent hover:bg-accent hover:text-on-accent lg:inline-flex"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="1.5" />
                <circle cx="9" cy="10" r="1.6" />
                <path d="M21 16l-5-5-8 8" />
              </svg>
              {item.label}
            </Link>
          ))}
          <span className="hidden sm:block">
            <ButtonLink href="/book" className="h-10 px-5 text-[11px]">Check your date</ButtonLink>
          </span>
          <span className="sm:hidden">
            <ButtonLink href="/book" className="h-9 px-4 text-[11px]">Book</ButtonLink>
          </span>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
