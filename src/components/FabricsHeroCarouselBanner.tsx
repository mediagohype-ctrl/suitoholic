"use client";

import { useBannerMedia } from "@/context/SiteDataProvider";

const original = "/banners/fabrics-finest-original.png";
const fullscreen = "/banners/fabrics-finest-fullscreen-restored.webp";

export default function FabricsHeroCarouselBanner() {
  const bannerMedia = useBannerMedia();
  const bannerImage = bannerMedia("fabrics-hero-finest", original);
  const useOriginalArtwork = bannerImage === original;

  return (
    <section
      aria-label="Suitoholic fabric collection banner"
      className={`w-full bg-[#21150e] pt-16 sm:pt-26 ${useOriginalArtwork ? "[@media(min-width:64rem)_and_(min-aspect-ratio:19/10)]:pt-0" : ""}`}
    >
      <div className="relative">
        <picture className="block">
          {useOriginalArtwork && (
            <source
              media="(min-width: 64rem) and (min-aspect-ratio: 19/10)"
              srcSet={fullscreen}
              width={1836}
              height={856}
            />
          )}
          {/* Serve the artwork directly to preserve the weave detail. */}
          <img
            src={bannerImage}
            alt="The World's Finest Fabrics. A stack of cream, blue pinstripe, brown, white, navy, and black-and-white striped fabrics."
            width={useOriginalArtwork ? 1671 : undefined}
            height={useOriginalArtwork ? 941 : undefined}
            className={`block h-auto w-full ${useOriginalArtwork ? "[@media(min-width:64rem)_and_(min-aspect-ratio:19/10)_and_(max-aspect-ratio:11/5)]:h-svh [@media(min-width:64rem)_and_(min-aspect-ratio:19/10)]:object-cover [@media(min-width:64rem)_and_(min-aspect-ratio:19/10)]:object-top" : ""}`}
            loading="eager"
            fetchPriority="high"
          />
        </picture>
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-[min(3vw,2.75rem)] bg-linear-to-b from-[#21150e] to-transparent ${useOriginalArtwork ? "[@media(min-width:64rem)_and_(min-aspect-ratio:19/10)]:hidden" : ""}`}
        />
      </div>
    </section>
  );
}
