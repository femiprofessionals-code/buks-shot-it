import Image from "next/image";
import Link from "next/link";
import { photos, servicePhotos } from "@/content/images";
import { serviceList } from "@/content/services";
import { ArrowLink, ButtonLink, Placeholder } from "@/components/ui";
import { CinemaHero } from "@/components/cinema-hero";

/** Home: photographs first. Prices live on the service and pricing pages (decided 18 Nov 2026). */
export default function HomePage() {
  return (
    <>
      {/* Opening sequence */}
      <CinemaHero
        slides={[
          { src: photos.coupleNight.src, alt: photos.coupleNight.alt, label: "Weddings", position: "58% 45%" },
          { src: photos.concertLights.src, alt: photos.concertLights.alt, label: "Events" },
          { src: photos.portraitReading.src, alt: photos.portraitReading.alt, label: "Portraits" },
          { src: photos.styledCake.src, alt: photos.styledCake.alt, label: "Products" },
          { src: photos.whiteDressDesert.src, alt: photos.whiteDressDesert.alt, label: "Weddings", position: "50% 60%" },
        ]}
      >
        <div className="wrap flex flex-col gap-7 pb-24 md:gap-8 md:pb-32">
          <p className="label-rule hero-in text-fg-soft [animation-delay:1.3s]">Wedding · Portrait · Event · Product</p>
          <h1 className="cinema-title max-w-[12ch] text-[clamp(3.5rem,9vw,8.5rem)] leading-[0.95] tracking-[-0.02em]">
            <span className="line-mask"><span>Every frame,</span></span>{" "}
            <span className="line-mask"><em>considered.</em></span>
          </h1>
          <div className="hero-in flex flex-wrap items-center gap-x-10 gap-y-5 [animation-delay:1.45s]">
            <ButtonLink href="/book">Check your date</ButtonLink>
            <ButtonLink href="/portfolio" variant="onPhoto">View the work</ButtonLink>
          </div>
        </div>
      </CinemaHero>

      {/* Approach */}
      <section className="wrap grid gap-8 py-20 md:grid-cols-[4fr_8fr] md:gap-16 md:py-40">
        <p className="label-rule reveal">The approach</p>
        <div className="reveal flex flex-col gap-10">
          <p className="font-display text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.25] text-ink">
            Weddings, portraits, events and products, photographed for couples, families, professionals and growing brands.{" "}
            <span className="text-muted">
              I take no more than two sessions a day, so every one gets time to prepare, my full attention on the day, and time to
              edit properly afterwards.
            </span>
          </p>
          <ArrowLink href="/about">About Buks Shot It</ArrowLink>
        </div>
      </section>

      {/* Services: four large photographs */}
      <section aria-labelledby="services-title" className="border-t border-line">
        <div className="wrap flex flex-wrap items-end justify-between gap-6 pb-12 pt-24 md:pt-32">
          <div className="reveal flex flex-col gap-5">
            <p className="label-rule">What I photograph</p>
            <h2 id="services-title" className="focus-pull text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.02]">
              Four services, <em>one standard</em>
            </h2>
          </div>
          <ArrowLink href="/pricing" className="reveal">Services and pricing</ArrowLink>
        </div>
        <ul className="grid gap-[3px] sm:grid-cols-2">
          {serviceList.map((s, i) => (
            <li key={s.slug}>
              <Link href={s.path} className="scheme-dark reveal-img group relative block aspect-[4/5] overflow-hidden bg-card text-ink no-underline sm:aspect-[4/3]">
                <div className="parallax">
                  <Image
                    src={servicePhotos[s.slug].panel.src}
                    alt=""
                    fill
                    placeholder="blur"
                    sizes="(max-width: 640px) 100vw, 50vw"
                    className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgb(14_13_12/0.88)_0%,rgb(14_13_12/0.35)_30%,rgb(14_13_12/0)_55%)]" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-6 md:p-10">
                  <div className="flex flex-col gap-3">
                    <span className="text-[12px] font-medium tracking-[0.22em] text-gild">0{i + 1}</span>
                    <h3 className="text-[clamp(2.25rem,4vw,3.5rem)] leading-none">{s.name}</h3>
                    <p className="max-w-[36ch] text-[15px] leading-relaxed text-fg-soft">{s.panelLine}</p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full border border-ink/50 transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-page md:flex"
                  >
                    →
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Interlude: a widescreen still */}
      <section className="scheme-dark film-grain vignette relative isolate overflow-hidden bg-page" aria-label="Interlude">
        <div className="relative aspect-[4/3] w-full sm:aspect-[2.39/1]">
          <div className="parallax -z-10">
            <Image src={photos.fieldWalk.src} alt={photos.fieldWalk.alt} fill placeholder="blur" quality={85} sizes="100vw" className="object-cover" />
          </div>
          <div aria-hidden="true" className="absolute inset-0 -z-[1] bg-[linear-gradient(to_top,rgb(14_13_12/0.75),rgb(14_13_12/0.1)_55%)]" />
          <div className="wrap absolute inset-x-0 bottom-0 pb-10 md:pb-16">
            <p className="focus-pull max-w-[18ch] font-display text-[clamp(2rem,4.6vw,4.5rem)] leading-[1.05] text-ink">
              Two sessions a day. <em>All of my attention.</em>
            </p>
          </div>
        </div>
      </section>

      {/* Selected work: a film reel moved by scrolling */}
      <section className="reel scheme-dark film-grain relative bg-page" aria-labelledby="reel-title">
        <div className="reel-sticky">
          <div className="wrap flex flex-wrap items-end justify-between gap-6 pb-10 pt-24 md:pt-16">
            <div className="flex flex-col gap-5">
              <p className="label-rule">Selected work</p>
              <h2 id="reel-title" className="focus-pull text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.02]">
                Recent <em>work</em>
              </h2>
            </div>
            <ArrowLink href="/portfolio" tone="accent">See the full portfolio</ArrowLink>
          </div>
          <div className="flex flex-col gap-3 pb-16 md:pb-10">
            <div aria-hidden="true" className="sprockets" />
            <ul className="reel-track" aria-label="Recent photographs">
              {[photos.whiteDressDesert, photos.concertLights, photos.portraitClose, photos.styledBakery, photos.familyCity, photos.fireworks, photos.coffeeBar].map((p, i) => (
                <li key={p.id} className="w-[min(78vw,720px)]">
                  <Link href={`/portfolio/${p.category}`} className="group flex flex-col gap-3 text-ink no-underline">
                    <span className="relative block aspect-[16/9] overflow-hidden bg-card">
                      <Image src={p.src} alt={p.alt} fill placeholder="blur" sizes="(max-width: 768px) 78vw, 720px" className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]" />
                    </span>
                    <span className="flex items-baseline justify-between text-[11px] uppercase tracking-[0.24em] text-muted">
                      <span className="tnum">Frame {String(i + 1).padStart(2, "0")}</span>
                      <span className="group-hover:text-gild">{p.category.charAt(0).toUpperCase() + p.category.slice(1)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <div aria-hidden="true" className="sprockets" />
          </div>
        </div>
      </section>

      {/* About */}
      <section className="border-t border-line">
        <div className="wrap grid items-center gap-12 py-28 md:grid-cols-[5fr_7fr] md:gap-20 md:py-36">
          <div className="reveal flex aspect-[4/5] items-center justify-center border border-dashed border-gild/60 bg-card p-8 text-center text-sm">
            <Placeholder>a photograph of the photographer behind Buks Shot It</Placeholder>
          </div>
          <div className="reveal flex flex-col gap-7">
            <p className="label-rule">About</p>
            <h2 className="text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.02]">
              Behind the <em>camera</em>
            </h2>
            <p className="max-w-[52ch] text-lg leading-[1.75] text-fg-soft">
              <Placeholder>two or three sentences introducing the photographer behind Buks Shot It</Placeholder>
            </p>
            <ArrowLink href="/about">More about Buks Shot It</ArrowLink>
          </div>
        </div>
      </section>

      {/* Closing */}
      <section className="relative isolate overflow-hidden border-t border-line">
        <div className="parallax -z-20">
          <Image src={photos.coupleBench.src} alt="" fill placeholder="blur" sizes="100vw" className="object-cover opacity-30" />
        </div>
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-page via-page/60 to-page" />
        <div className="wrap reveal flex flex-col items-center gap-8 py-32 text-center md:py-44">
          <p className="label-rule">Two sessions a day, at most</p>
          <h2 className="text-[clamp(3rem,7vw,6rem)] leading-[1]">
            Ready when <em>you are.</em>
          </h2>
          <p className="max-w-[46ch] text-lg leading-relaxed text-fg-soft">
            Dates close once they reach two sessions. The request form asks only what the session needs.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-5">
            <ButtonLink href="/book">Check your date</ButtonLink>
            <ArrowLink href="/contact">Ask a question</ArrowLink>
          </div>
        </div>
      </section>
    </>
  );
}
