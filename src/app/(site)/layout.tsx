import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileBookingBar } from "@/components/mobile-booking-bar";
import { isProduction } from "@/content/site";
import { ApertureCursor } from "@/components/aperture-cursor";
import { ViewTransition } from "react";

/** Public website: preview banner, header, footer and the mobile booking bar. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {isProduction ? null : (
        <p className="pointer-events-none fixed bottom-3 left-3 z-30 rounded-full bg-ink/80 px-3 py-1 text-[10px] tracking-[0.04em] text-page backdrop-blur sm:text-[11px]">
          Preview<span className="hidden sm:inline"> · temporary stock photographs · not yet open for bookings</span><span className="sm:hidden"> · stock photos</span>
        </p>
      )}
      <SiteHeader />
      {/* Page changes dissolve like a film cut (see ::view-transition rules in globals.css). */}
      <ViewTransition update="dissolve" default="none">
        <main id="main" className="flex-1">{children}</main>
      </ViewTransition>
      <SiteFooter />
      <MobileBookingBar />
      <ApertureCursor />
    </>
  );
}
