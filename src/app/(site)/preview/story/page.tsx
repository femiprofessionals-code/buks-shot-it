import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { photos } from "@/content/images";
import { isProduction } from "@/content/site";
import { StoryView } from "@/components/story-view";
import type { GridPhoto } from "@/components/photo-grid";

export const metadata: Metadata = {
  title: "Preview story",
  robots: { index: false, follow: false },
};

/**
 * Shows how a story page looks before real galleries exist. Preview builds only (404 on the
 * launched site). Names, venue and credits are bracketed placeholders; photographs are the
 * temporary stock images.
 */
export default function PreviewStory() {
  if (isProduction) notFound();
  const list = [
    photos.coupleNight, photos.whiteDressDesert, photos.callaLily, photos.coupleBench, photos.daisy,
    photos.fieldWalk, photos.lakeSunset, photos.portraitSunlight, photos.stringLights, photos.styledCake, photos.fireworks,
  ];
  const grid: GridPhoto[] = list.map((p) => ({ id: p.id, src: p.src, alt: p.alt, label: "" }));
  return (
    <StoryView
      story={{
        title: "[Couple names]",
        categoryLabel: "Weddings · preview",
        categoryHref: "/portfolio/weddings",
        venue: "[Venue]",
        location: "[Place]",
        description: "Preview of a story page. Names, venue and credits are placeholders, and the photographs are temporary stock images.",
        credits: [
          { role: "Venue", name: "[Venue name]" },
          { role: "Planning", name: "[Planner]" },
          { role: "Florals", name: "[Florist]" },
          { role: "Dress", name: "[Designer]" },
          { role: "Hair & make-up", name: "[Artist]" },
        ],
        photos: grid,
        next: { href: "/portfolio", title: "All work", place: null },
        bookHref: "/book?service=weddings",
      }}
    />
  );
}
