import Link from "next/link";
import { portfolioPhotos } from "@/content/images";
import { serviceList, type ServiceSlug } from "@/content/services";
import { getPublicPortfolio, type PublicGallery } from "@/lib/portfolio";
import { PhotoGrid, type GridPhoto } from "./photo-grid";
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
        .map((p) => ({ kind: "remote" as const, id: p.id, src: p.src, srcSet: p.srcSet, largest: p.largest, width: p.width, height: p.height, blur: p.blur, alt: p.alt, label: nameOf(p.category), featured: p.featured }))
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
          <h2 id="galleries-title" className="text-[clamp(2rem,3.6vw,3rem)]">Complete <em>galleries</em></h2>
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
              <h2 className="text-[32px] leading-tight group-hover:text-gild">{g.title}</h2>
              <p className="text-sm text-muted">{g.photos.length} photographs</p>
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

export async function GalleryView({ slug }: { slug: string }) {
  const live = await getPublicPortfolio();
  const g = live?.find((x) => x.slug === slug);
  if (!g) return null;
  const photos: GridPhoto[] = g.photos.map((p) => ({
    kind: "remote", id: p.id, src: p.src, srcSet: p.srcSet, largest: p.largest, width: p.width, height: p.height, blur: p.blur, alt: p.alt, label: "",
  }));
  return (
    <>
      <section className="wrap flex flex-col gap-7 pb-14 pt-20 md:pt-28">
        <p className="label-rule"><Link href={`/portfolio/${g.category}`} className="text-muted no-underline hover:text-gild">{nameOf(g.category)}</Link></p>
        <h1 className="text-[clamp(3rem,7vw,6rem)] leading-[1] tracking-[-0.015em]">{g.title}</h1>
        {g.description ? <p className="max-w-[60ch] text-[19px] leading-relaxed text-fg-soft">{g.description}</p> : null}
        <p className="text-[12px] uppercase tracking-[0.2em] text-muted">{g.photos.length} photographs</p>
      </section>
      <PhotoGrid photos={photos} layout="wall" />
      <section className="border-t border-line">
        <div className="wrap flex flex-wrap items-center justify-between gap-8 py-24">
          <h2 className="text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.04]">Book a session <em>like this</em></h2>
          <ButtonLink href="/book">Check your date</ButtonLink>
        </div>
      </section>
    </>
  );
}
