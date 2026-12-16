import Link from "next/link";
import { portfolioPhotos } from "@/content/images";
import { serviceList, type ServiceSlug } from "@/content/services";
import { getPublicPortfolio, type PublicGallery } from "@/lib/portfolio";
import { PhotoGrid, type GridPhoto } from "./photo-grid";
import { StoryView } from "./story-view";
import { HomeChrome } from "./home-chrome";
import { ButtonLink } from "./ui";

const nameOf = (slug: ServiceSlug) => serviceList.find((s) => s.slug === slug)?.name ?? slug;

export function CategoryNav({ current, allHref = "/portfolio" }: { current: ServiceSlug | "all" | null; allHref?: string }) {
  const filters: { href: string; label: string; key: ServiceSlug | "all" }[] = [
    { href: allHref, label: "All", key: "all" },
    ...serviceList.map((s) => ({ href: `/portfolio/${s.slug}`, label: s.name, key: s.slug })),
  ];
  return (
    <nav aria-label="Portfolio categories" className="-mx-1 flex gap-x-6 gap-y-2 overflow-x-auto px-1 [scrollbar-width:none] sm:flex-wrap">
      {filters.map((f) => (
        <Link
          key={f.key}
          href={f.href}
          aria-current={f.key === current ? "page" : undefined}
          className={`flex h-10 shrink-0 items-center border-b text-[11px] font-medium uppercase tracking-[0.22em] no-underline transition-colors ${
            f.key === current ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"
          }`}
        >
          {f.label}
        </Link>
      ))}
    </nav>
  );
}

/**
 * The gallery wall: square photographs edge to edge, the page's main content.
 * Live: published portfolio photographs, featured first. Before then: the preview images.
 */
export async function GalleryWall({ category, title, heading, allHref }: { category: ServiceSlug | "all"; title: string; heading: React.ReactNode; allHref?: string }) {
  const live = await getPublicPortfolio();
  const photos: GridPhoto[] = live
    ? live
        .filter((g) => category === "all" || g.category === category)
        .flatMap((g) => g.photos)
        .sort((a, b) => Number(b.featured) - Number(a.featured))
        .map((p) => ({
          kind: "remote" as const, id: p.id, src: p.src, srcSet: p.srcSet, largest: p.largest, width: p.width, height: p.height, blur: p.blur, alt: p.alt,
          label: nameOf(p.category), featured: p.featured,
          story: { href: `/portfolio/${p.gallerySlug}`, title: p.galleryTitle, place: p.galleryPlace },
        }))
    : (category === "all" ? portfolioPhotos : portfolioPhotos.filter((p) => p.category === category)).map((p) => ({ id: p.id, src: p.src, alt: p.alt, label: nameOf(p.category) }));
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3 px-4 pb-5 pt-6 sm:px-6 md:pt-10 lg:px-8">
        <h1 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-none">
          <span className="sr-only">{title}: </span>
          <span aria-hidden="true">{heading}</span>
        </h1>
        <CategoryNav current={category} allHref={allHref} />
      </div>
      {photos.length > 0 ? <PhotoGrid photos={photos} layout="wall" /> : <p className="px-4 py-24 text-center text-muted">New photographs are on their way.</p>}
      {live && live.filter((g) => category === "all" || g.category === category).length > 0 ? (
        <section className="wrap flex flex-col gap-10 py-24" aria-labelledby="galleries-title">
          <h2 id="galleries-title" className="text-[clamp(2rem,3.6vw,3rem)]"><em>Stories</em></h2>
          <GalleryCards galleries={live.filter((g) => category === "all" || g.category === category)} />
        </section>
      ) : null}
      <section className="flex flex-col items-center gap-6 px-4 py-20 text-center md:py-28">
        <p className="font-display text-[clamp(1.75rem,3.4vw,2.75rem)] leading-tight">Every frame, <em>considered.</em></p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <ButtonLink href="/book">Check your date</ButtonLink>
          <ButtonLink href="/pricing" variant="secondary">Services and pricing</ButtonLink>
        </div>
      </section>
    </>
  );
}

/**
 * The home page, Bottega53-style: a black wall of square photographs from the first pixel,
 * the logo and vertical MENU / BOOK floating over it, a caption on every photograph.
 * Shows full rows only (a multiple of 6 fits both 2 and 3 across); the portfolio has them all.
 */
export async function HomeWall() {
  const live = await getPublicPortfolio();
  const all: GridPhoto[] = live
    ? live
        .flatMap((g) => g.photos)
        .sort((a, b) => Number(b.featured) - Number(a.featured))
        .map((p) => ({
          kind: "remote" as const, id: p.id, src: p.src, srcSet: p.srcSet, largest: p.largest, width: p.width, height: p.height, blur: p.blur, alt: p.alt,
          label: nameOf(p.category), featured: p.featured,
          story: { href: `/portfolio/${p.gallerySlug}`, title: p.galleryTitle, place: p.galleryPlace },
        }))
    : portfolioPhotos.map((p) => ({ id: p.id, src: p.src, alt: p.alt, label: nameOf(p.category) }));
  const photos = all.length >= 6 ? all.slice(0, all.length - (all.length % 6)) : all;
  return (
    <div className="scheme-dark bg-page text-ink">
      <HomeChrome />
      <h1 className="sr-only">Buks Shot It: wedding, portrait, event and product photography</h1>
      {photos.length > 0 ? <PhotoGrid photos={photos} layout="cover" /> : <p className="px-4 py-40 text-center text-muted">New photographs are on their way.</p>}
      {live?.length ? (
        <section className="wrap flex flex-col gap-10 py-24" aria-labelledby="galleries-title">
          <h2 id="galleries-title" className="text-[clamp(2rem,3.6vw,3rem)]"><em>Stories</em></h2>
          <GalleryCards galleries={live} />
        </section>
      ) : null}
      <section className="flex flex-col items-center gap-6 px-4 py-20 text-center md:py-28">
        <p className="font-display text-[clamp(1.75rem,3.4vw,2.75rem)] leading-tight">Every frame, <em>considered.</em></p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <ButtonLink href="/book">Check your date</ButtonLink>
          <ButtonLink href="/portfolio" variant="secondary">See all the work</ButtonLink>
        </div>
      </section>
    </div>
  );
}

function GalleryCards({ galleries }: { galleries: PublicGallery[] }) {
  return (
    <ul className="grid gap-x-[3px] gap-y-14 sm:grid-cols-2">
      {galleries.map((g) => (
        <li key={g.slug}>
          <Link href={`/portfolio/${g.slug}`} className="reveal group flex flex-col gap-4 text-ink no-underline">
            <div className="relative aspect-[4/3] overflow-hidden bg-card">
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-generated sizes */}
              <img src={g.cover.src} srcSet={g.cover.srcSet} sizes="(max-width: 640px) 100vw, 50vw" alt={g.cover.alt} width={g.cover.width} height={g.cover.height} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]" />
            </div>
            <div className="flex flex-col gap-1.5 px-1">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gild">{nameOf(g.category)}</p>
              <h3 className="font-display text-[32px] italic leading-tight group-hover:text-gild">{g.title}</h3>
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted">
                {[[g.venue, g.location].filter(Boolean).join(", "), `${g.photos.length} photographs`].filter(Boolean).join(" · ")}
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export async function PortfolioView({ category }: { category: ServiceSlug | "all" }) {
  return (
    <GalleryWall
      category={category}
      title={category === "all" ? "Portfolio" : `${nameOf(category)} portfolio`}
      heading={category === "all" ? <>Selected <em>work</em></> : <em>{nameOf(category)}</em>}
    />
  );
}

/** A published gallery as a story page (null when it isn't published). */
export async function GalleryView({ slug }: { slug: string }) {
  const live = await getPublicPortfolio();
  const all = live ?? [];
  const at = all.findIndex((x) => x.slug === slug);
  if (at < 0) return null;
  const g = all[at];
  const nextG = all.length > 1 ? all[(at + 1) % all.length] : null;
  const photos: GridPhoto[] = g.photos.map((p) => ({
    kind: "remote", id: p.id, src: p.src, srcSet: p.srcSet, largest: p.largest, width: p.width, height: p.height, blur: p.blur, alt: p.alt, label: "",
  }));
  const service = serviceList.find((x) => x.slug === g.category);
  return (
    <StoryView
      story={{
        title: g.title,
        categoryLabel: nameOf(g.category),
        categoryHref: `/portfolio/${g.category}`,
        venue: g.venue,
        location: g.location,
        description: g.description,
        credits: g.credits,
        photos,
        next: nextG ? { href: `/portfolio/${nextG.slug}`, title: nextG.title, place: [nextG.venue, nextG.location].filter(Boolean).join(", ") || null } : null,
        bookHref: service ? `/book?service=${service.slug}` : "/book",
      }}
    />
  );
}
