"use client";

import { useBannerMedia } from "@/context/SiteDataProvider";

const original = "/banners/fabrics-finest-original.png";

export default function FabricsHeroCarouselBanner() {
  const bannerMedia = useBannerMedia();
  const bannerImage = bannerMedia("fabrics-hero-finest", original);
  const useOriginalArtwork = bannerImage === original;
  return (
    <section aria-label="Suitoholic fabric collection banner" className="relative h-dvh w-full overflow-hidden bg-[#21150e]">
      {useOriginalArtwork && (
        <div aria-hidden="true" className="absolute inset-0 scale-110 bg-[url('/banners/fabrics-finest-original.png')] bg-cover bg-center blur-2xl" />
      )}
      <picture>
        {useOriginalArtwork && (
          <source media="(min-aspect-ratio: 16/9)" srcSet="/banners/fabrics-finest-wide.webp" />
        )}
        <img
          src={bannerImage}
          alt="The World’s Finest Fabrics. A stack of cream, blue pinstripe, brown, white, navy, and black-and-white striped fabrics."
          className={`absolute inset-0 size-full ${useOriginalArtwork ? "object-contain [@media(min-aspect-ratio:16/9)]:object-cover" : "object-cover"}`}
          loading="eager"
          fetchPriority="high"
        />
      </picture>
    </section>
  );
}
