import { GalleryWall } from "@/components/portfolio-view";

/**
 * Home: the gallery is the page (client direction, 16 Dec 2026). Services, pricing, about and
 * contact live in the menu; booking stays one tap away in the header and below the photographs.
 */
export default function HomePage() {
  return <GalleryWall category="all" allHref="/" title="Buks Shot It: wedding, portrait, event and product photography" heading={<>Selected <em>work</em></>} />;
}
